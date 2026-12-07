import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { payment_year_id } = await req.json();

    // Get region distributions for this year
    const { data: regionDists, error: rdError } = await supabase
      .from('region_distributions')
      .select('*, region:region_id(region_name)')
      .eq('payment_year_id', payment_year_id)
      .gt('total_distribution_amount', 0);

    if (rdError) throw rdError;

    let totalProcessed = 0;

    for (const rd of regionDists) {
      // Get households in this region with population
      const { data: households, error: hError } = await supabase
        .from('households')
        .select(`
          id,
          dwelling_number,
          household_number,
          village:village_id(
            id, village_name, village_code, region_id,
            region:region_id(id, region_name)
          )
        `)
        .eq('village.region_id', rd.region_id);

      if (hError) throw hError;

      // Calculate population per household
      const householdPopulations: any[] = [];
      let totalPopulation = 0;

      for (const h of households) {
        const { count } = await supabase
          .from('people')
          .select('*', { count: 'exact', headCount: true })
          .eq('household_id', h.id);

        const pop = count || 0;
        totalPopulation += pop;

        // Get household head
        const { data: head } = await supabase
          .from('people')
          .select('id, first_name, last_name, relationship')
          .eq('household_id', h.id)
          .ilike('relationship', '%head%')
          .limit(1)
          .maybeSingle();

        // Get bank account
        const { data: bank } = await supabase
          .from('bank_accounts')
          .select('account_name, account_number, bank, branch_code')
          .eq('household_id', h.id)
          .limit(1)
          .maybeSingle();

        householdPopulations.push({
          household_id: h.id,
          village_id: h.village?.id,
          dwelling_number: h.dwelling_number,
          household_number: h.household_number,
          village_name: h.village?.village_name,
          village_code: h.village?.village_code,
          population: pop,
          head_id: head?.id,
          head_first_name: head?.first_name,
          head_last_name: head?.last_name,
          account_name: bank?.account_name,
          account_number: bank?.account_number,
          bank: bank?.bank,
          branch_code: bank?.branch_code,
        });
      }

      if (totalPopulation === 0) continue;

      const perCapitaRate = rd.total_distribution_amount / totalPopulation;

      // Update region distribution with calculated values
      await supabase
        .from('region_distributions')
        .update({
          total_region_population: totalPopulation,
          per_capita_rate: perCapitaRate,
          status: 'calculated',
          calculated_at: new Date().toISOString(),
        })
        .eq('id', rd.id);

      // Insert payment distributions
      let unadjustedTotal = 0;
      const distributions = householdPopulations.map((h, idx) => {
        const unadjusted = Math.round(h.population * perCapitaRate * 100) / 100;
        unadjustedTotal += unadjusted;
        return {
          payment_year_id: payment_year_id,
          region_id: rd.region_id,
          village_id: h.village_id,
          household_id: h.household_id,
          person_id: h.head_id,
          household_population: h.population,
          per_capita_rate: perCapitaRate,
          total_amount: unadjusted,
          account_name: h.account_name,
          account_number: h.account_number,
          bank: h.bank,
          branch_code: h.branch_code,
          account_status: h.account_number ? 'valid' : 'missing',
        };
      });

      // Adjust first household to match exact total
      if (distributions.length > 0) {
        const remainder = rd.total_distribution_amount - unadjustedTotal;
        distributions[0].total_amount = Math.round((distributions[0].total_amount + remainder) * 100) / 100;
      }

      // Delete existing distributions for this region/year
      await supabase
        .from('payment_distributions')
        .delete()
        .eq('payment_year_id', payment_year_id)
        .eq('region_id', rd.region_id);

      // Insert new distributions
      if (distributions.length > 0) {
        const { error: insertError } = await supabase
          .from('payment_distributions')
          .insert(distributions);
        if (insertError) throw insertError;
      }

      totalProcessed += distributions.length;
    }

    return new Response(JSON.stringify({
      success: true,
      total_households: totalProcessed,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});