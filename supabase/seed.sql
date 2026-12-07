-- ============================================================
-- CMCA PAYMENT APP - SEED DATA
-- Ok Tedi Mining Limited - CR&S Department
-- ============================================================

-- ============================================================
-- 1. REGIONS (9 CMCA Regions)
-- ============================================================
INSERT INTO region (id, region_name) VALUES
  (1, 'Mine Villages'),
  (2, 'North Ok Tedi'),
  (3, 'Lower Ok Tedi'),
  (4, 'Highway'),
  (5, 'Middle Fly'),
  (6, 'Suki Fly Gogo'),
  (7, 'Manawete'),
  (8, 'Kiwaba'),
  (9, 'Dudi')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. SAMPLE VILLAGES (for testing — import full list via CSV)
-- ============================================================
INSERT INTO village (id, village_code, village_name, region_id) VALUES
  -- Mine Villages
  (1, 101, 'Kiunga', 1),
  (2, 102, 'Tabubil', 1),
  (3, 103, 'Ok Tedi Mine Camp', 1),
  -- North Ok Tedi
  (4, 201, 'Furile', 2),
  (5, 202, 'Obo', 2),
  (6, 203, 'Olgab', 2),
  -- Lower Ok Tedi
  (7, 301, 'Manda', 3),
  (8, 302, 'Igabi', 3),
  (9, 303, 'Otombo', 3),
  (10, 304, 'Igu', 3),
  -- Highway
  (11, 401, 'Bimin', 4),
  (12, 402, 'Faiabo', 4),
  (13, 403, 'Kwikwa', 4),
  -- Middle Fly
  (14, 501, 'Balambugai', 5),
  (15, 502, 'Kwibumerim', 5),
  (16, 503, 'Imonda', 5),
  -- Suki Fly Gogo
  (17, 601, 'Suki', 6),
  (18, 602, 'Gogol', 6),
  (19, 603, 'Pipip', 6),
  -- Manawete
  (20, 701, 'Manawete', 7),
  (21, 702, 'Wabodin', 7),
  -- Kiwaba
  (22, 801, 'Kiwaba', 8),
  (23, 802, 'Barama', 8),
  -- Dudi
  (24, 901, 'Dudi', 9),
  (25, 902, 'Urap', 9)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 3. SAMPLE HOUSEHOLDS (for testing)
-- ============================================================
INSERT INTO households (id, dwelling_number, household_number, village_id) VALUES
  -- Kiunga
  (1, 1, 1, 1), (2, 1, 2, 1), (3, 2, 1, 1), (4, 2, 2, 1),
  -- Tabubil
  (5, 1, 1, 2), (6, 1, 2, 2), (7, 2, 1, 2),
  -- Furile
  (8, 1, 1, 4), (9, 1, 2, 4), (10, 2, 1, 4),
  -- Manda
  (11, 1, 1, 7), (12, 1, 2, 7), (13, 2, 1, 7),
  -- Bimin
  (14, 1, 1, 11), (15, 1, 2, 11),
  -- Balambugai
  (16, 1, 1, 14), (17, 1, 2, 14),
  -- Suki
  (18, 1, 1, 17), (19, 1, 2, 17),
  -- Manawete
  (20, 1, 1, 20), (21, 1, 2, 20),
  -- Kiwaba
  (22, 1, 1, 22), (23, 1, 2, 22),
  -- Dudi
  (24, 1, 1, 24), (25, 1, 2, 24)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 4. SAMPLE PEOPLE (for testing — head + family members)
-- ============================================================
INSERT INTO people (id, first_name, last_name, sex, relationship, age_group, dob, household_id) VALUES
  -- Household 1 (Kiunga)
  (1, 'Samau', 'Kawa', 'M', 'Head', 'Adult', '1975-03-15', 1),
  (2, 'Matha', 'Segereba', 'F', 'Wife', 'Adult', '1978-07-22', 1),
  (3, 'Gebon', 'Samau', 'M', 'Son', 'Child', '2010-05-10', 1),
  (4, 'Onaba', 'Samau', 'M', 'Son', 'Child', '2012-09-18', 1),
  (5, 'Kawa', 'Samau', 'M', 'Son', 'Baby', '2016-11-23', 1),
  -- Household 2 (Kiunga)
  (6, 'Kiritu', 'Wedere', 'F', 'Head', 'Adult', '1980-01-10', 2),
  (7, 'Bamege', 'Gagare', 'F', 'Daughter', 'Adult', '1995-04-05', 2),
  (8, 'Philip', 'Guparu', 'M', 'Grandchild', 'Baby', '2016-11-23', 2),
  (9, 'Guparu', 'Segereba', 'M', 'Son', 'Adult', '1992-06-14', 2),
  (10, 'Sabaid', 'Guparu', 'M', 'Son', 'Baby', '2015-11-03', 2),
  -- Household 3 (Kiunga)
  (11, 'Diwiri', 'Segereba', 'M', 'Head', 'Adult', '1978-08-20', 3),
  (12, 'Kenato', 'Semo', 'F', 'Wife', 'Adult', '1982-03-11', 3),
  (13, 'Jovin', 'Diwiri', 'M', 'Son', 'Child', '2010-02-14', 3),
  (14, 'Segereba Jnr', 'Diwiri', 'M', 'Son', 'Baby', '2018-07-11', 3),
  (15, 'Nimrod', 'Diwiri', 'M', 'Son', 'Baby', '2020-04-02', 3),
  -- Household 4 (Kiunga)
  (16, 'Daesa', 'Samau', 'M', 'Head', 'Adult', '1985-05-18', 4),
  (17, 'Philemon', 'Kambi', 'M', 'Husband', 'Adult', '1983-09-22', 4),
  -- Household 5 (Tabubil)
  (18, 'Bagari', 'Samuel', 'M', 'Head', 'Adult', '1972-11-08', 5),
  (19, 'Mamu', 'Bagari', 'F', 'Wife', 'Adult', '1975-06-14', 5),
  (20, 'Leroy', 'Bagari', 'M', 'Son', 'Adult', '1998-03-21', 5),
  (21, 'Frank', 'Bagari', 'M', 'Son', 'Teenage', '2006-08-09', 5),
  (22, 'Makamu', 'Bagari', 'M', 'Son', 'Child', '2012-04-15', 5),
  -- Household 6 (Tabubil)
  (23, 'Etheraim', 'Bagari', 'M', 'Head', 'Adult', '1980-02-28', 6),
  (24, 'Flora - Jnr', 'Bagari', 'F', 'Daughter', 'Adult', '1998-02-01', 6),
  -- Household 7 (Tabubil)
  (25, 'Jaquilyn', 'Bagari', 'F', 'Head', 'Adult', '1998-02-01', 7),
  -- Household 8 (Furile)
  (26, 'Kuduma', 'Saima', 'M', 'Head', 'Adult', '1988-06-22', 8),
  (27, 'Janet', 'Dabu', 'F', 'Wife', 'Adult', '1990-06-30', 8),
  (28, 'Narea', 'Kuduma', 'F', 'Daughter', 'Child', '2014-02-28', 8),
  (29, 'Genesis', 'Kuduma', 'M', 'Son', 'Child', '2007-08-05', 8),
  (30, 'Arnold', 'Kuduma', 'M', 'Son', 'Child', '2010-09-21', 8),
  (31, 'Villana', 'Kuduma', 'M', 'Son', 'Child', '2012-01-30', 8),
  -- Household 9 (Furile)
  (32, 'Me''ea', 'Saima', 'M', 'Head', 'Adult', '1985-04-12', 9),
  (33, 'Samawo', 'Kuduma', 'F', 'Daughter', 'Baby', '2015-02-23', 9),
  (34, 'Ase', 'Saima', 'M', 'Grandchild', 'Child', '2009-05-14', 9),
  (35, 'Dimia', 'Saima', 'M', 'Son', 'Baby', '2019-02-08', 9),
  -- Household 10 (Furile)
  (36, 'Gonea', 'Saima', 'M', 'Head', 'Adult', '1990-07-18', 10),
  -- Household 11 (Manda)
  (37, 'Abu''u', 'Dimia', 'F', 'Head', 'Old Age', '1955-03-10', 11),
  (38, 'Mania', 'Saima', 'M', 'Son', 'Adult', '1982-11-25', 11),
  -- Household 12 (Manda)
  (39, 'Nataniel', 'David', 'M', 'Head', 'Adult', '1978-09-14', 12),
  (40, 'Daniel', 'Nataniel', 'M', 'Grandchild', 'Baby', '2016-03-09', 12),
  (41, 'Sinima', 'David', 'M', 'Son', 'Adult', '1998-05-22', 12),
  (42, 'Jack', 'David', 'M', 'Son', 'Adult', '2000-08-17', 12),
  (43, 'Douglas', 'Nathaniel', 'M', 'Son', 'Child', '2014-04-15', 12),
  (44, 'Benjamin', 'Nataniel', 'M', 'Son', 'Baby', '2017-12-17', 12),
  -- Household 13 (Manda)
  (45, 'Kevin', 'David', 'M', 'Head', 'Adult', '1999-07-17', 13),
  -- Household 14 (Bimin)
  (46, 'Daniel', 'Moide', 'M', 'Head', 'Adult', '1985-06-20', 14),
  (47, 'Keren', 'Demiel', 'F', 'Daughter', 'Adult', '1998-04-12', 14),
  (48, 'Kerma', 'Demiel', 'F', 'Daughter', 'Adult', '2000-09-08', 14),
  (49, 'Ase', 'Megi', 'M', 'Grandchild', 'Child', '2012-03-15', 14),
  (50, 'Boby', 'Megi', 'M', 'Son', 'Adult', '1995-07-22', 14),
  (51, 'Jonna', 'Megi', 'M', 'Son', 'Adult', '1997-11-30', 14),
  (52, 'Imok', 'Megi', 'M', 'Son', 'Teenage', '2007-05-18', 14),
  (53, 'Berol', 'Megi', 'M', 'Son', 'Child', '2013-08-09', 14),
  (54, 'Lazy', 'Megi', 'M', 'Son In-Law', 'Adult', '1995-02-14', 14),
  (55, 'Nelly', 'Kuruka', 'F', 'Wife', 'Adult', '1988-10-05', 14),
  -- Household 15 (Bimin)
  (56, 'Katherine', 'Koria', 'F', 'Non relative', 'Adult', '1990-05-20', 15),
  (57, 'Evread', 'Koria', 'F', 'Non relative', 'Adult', '1992-08-11', 15),
  (58, 'Leona', 'Koria', 'F', 'Non relative', 'Adult', '1995-12-03', 15),
  -- Household 16 (Balambugai)
  (59, 'Lodie', 'Ruki', 'M', 'Head', 'Adult', '1982-04-18', 16),
  (60, 'Siga', 'Ruki', 'F', 'Wife', 'Adult', '1985-09-22', 16),
  (61, 'Nania', 'Lodie', 'M', 'Daughter', 'Teenage', '2006-03-14', 16),
  (62, 'Shane', 'Lodie', 'M', 'Son', 'Child', '2012-07-08', 16),
  -- Household 17 (Balambugai)
  (63, 'Smiaeknai', 'Sime', 'M', 'Head', 'Adult', '1980-11-05', 17),
  (64, 'Wendie', 'Smiaeknai', 'F', 'Daughter', 'Teenage', '2008-02-19', 17),
  -- Household 18 (Suki)
  (65, 'Sruagen', 'Sulex', 'F', 'Daughter', 'Adult', '1995-06-12', 18),
  (66, 'Aewex', 'Sulex', 'M', 'Son', 'Adult', '1993-09-28', 18),
  (67, 'Jenny', 'Irowa', 'F', 'Wife', 'Adult', '1996-04-07', 18),
  -- Household 19 (Suki)
  (68, 'Kriwo', 'Hike', 'M', 'Grandchild', 'Child', '2015-06-09', 19),
  (69, 'Crecita', 'Takson', 'F', 'Grandchild', 'Baby', '2020-10-15', 19),
  (70, 'Kriwo', 'Peter', 'M', 'Son', 'Adult', '1992-03-18', 19),
  (71, 'Takson', 'Peter', 'M', 'Son', 'Adult', '1994-07-25', 19),
  (72, 'Rogah', 'Hike', 'M', 'Son', 'Adult', '1996-11-09', 19),
  (73, 'Rodrick', 'Hike', 'M', 'Son', 'Adult', '1998-05-14', 19),
  -- Household 20 (Manawete)
  (74, 'Mathew', 'Seba', 'M', 'Son', 'Adult', '1997-11-15', 20),
  (75, 'Wamar', 'Seba', 'M', 'Son', 'Child', '2010-06-26', 20),
  -- Household 21 (Manawete)
  (76, 'Manuba', 'Kubai', 'M', 'Brother', 'Adult', '1988-04-20', 21),
  (77, 'Siboa', 'Grimai', 'F', 'Sister In-Law', 'Adult', '1990-08-12', 21),
  (78, 'Simon', 'Kubai', 'M', 'Son', 'Adult', '1995-02-17', 21),
  -- Household 22 (Kiwaba)
  (79, 'Helen', 'Gadubu', 'F', 'Grandchild', 'Baby', '2021-11-08', 22),
  (80, 'Gadubu', 'Nudu', 'M', 'Son', 'Adult', '1990-05-14', 22),
  (81, 'Nauesa', 'Nudu', 'M', 'Son', 'Adult', '2003-02-11', 22),
  (82, 'Asoro', 'Nudu', 'M', 'Son', 'Child', '2013-09-29', 22),
  (83, 'Junior', 'Nudu', 'M', 'Son', 'Child', '2019-12-08', 22),
  (84, 'Jeremaiah', 'Greg', 'M', 'Son In-Law', 'Adult', '1998-10-16', 22),
  (85, 'Umia', 'Nido', 'F', 'Wife', 'Adult', '1971-06-16', 22),
  -- Household 23 (Kiwaba)
  (86, 'Kimaru', 'Nauesa', 'M', 'Head', 'Adult', '1975-08-22', 23),
  (87, 'Rose', 'Kimaru', 'F', 'Daughter', 'Child', '2014-02-02', 23),
  (88, 'Kimu', 'Kimaru', 'F', 'Daughter', 'Adult', '1998-05-11', 23),
  (89, 'Soiwauri', 'Kimaru', 'F', 'Daughter', 'Adult', '2000-09-18', 23),
  (90, 'Samea', 'Kimaru', 'M', 'Son', 'Adult', '2002-12-12', 23),
  (91, 'Clad', 'Kimaru', 'M', 'Son', 'Baby', '2020-11-06', 23),
  -- Household 24 (Dudi)
  (92, 'Murray', 'Bagari', 'M', 'Grandchild', 'Baby', '2017-01-12', 24),
  (93, 'Alphons', 'Bagari', 'M', 'Grandchild', 'Baby', '2019-04-22', 24),
  (94, 'Kathrina', 'Bagari', 'F', 'Grandchild', 'Baby', '2018-07-18', 24),
  (95, 'Jonah', 'Bagari', 'M', 'Grandchild', 'Baby', '2019-03-09', 24),
  -- Household 25 (Dudi)
  (96, 'Surumo', 'Bagari', 'F', 'Wife', 'Adult', '1985-06-14', 25),
  (97, 'Samuel', 'Bagari', 'M', 'Head', 'Adult', '1982-11-08', 25)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 5. SAMPLE BANK ACCOUNTS (for testing)
-- ============================================================
INSERT INTO bank_accounts (id, account_name, account_number, bank, branch_code, household_id, status) VALUES
  (1, 'Samau Kawa', '1010632717', 'BSP', '012345', 1, 'valid'),
  (2, 'Kiritu Wedere', '1010632741', 'BSP', '012345', 2, 'valid'),
  (3, 'Diwiri Segereba', '1014062861', 'BSP', '012345', 3, 'valid'),
  (4, 'Daesa Samau', '1010632758', 'BSP', '012345', 4, 'valid'),
  (5, 'Bagari Samuel', '7001967210', 'BSP', '012345', 5, 'valid'),
  (6, 'Etheraim Bagari', '7001967202', 'BSP', '012345', 6, 'valid'),
  (7, 'Jaquilyn Bagari', '0001116102', 'BSP', '012345', 7, 'valid'),
  (8, 'Kuduma Saima', '1013084874', 'BSP', '012345', 8, 'valid'),
  (9, 'Me''ea Saima', '1010636932', 'BSP', '012345', 9, 'valid'),
  (10, 'Gonea Saima', '1008252387', 'BSP', '012345', 10, 'valid'),
  (11, 'Abu''u Dimia', '7002762222', 'BSP', '012345', 11, 'valid'),
  (12, 'Nataniel David', '1009311877', 'BSP', '012345', 12, 'valid'),
  (13, 'Kevin David', '1010636940', 'BSP', '012345', 13, 'valid'),
  (14, 'Daniel Moide', '1009311885', 'BSP', '012345', 14, 'valid'),
  (15, 'Katherine Koria', '1001528689', 'BSP', '012345', 15, 'valid'),
  (16, 'Lodie Ruki', '1008252387', 'BSP', '012345', 16, 'valid'),
  (17, 'Smiaeknai Sime', '1012031181', 'BSP', '012345', 17, 'valid'),
  (18, 'Sruagen Sulex', '1010636957', 'BSP', '012345', 18, 'valid'),
  (19, 'Kriwo Hike', '1000941825', 'BSP', '012345', 19, 'valid'),
  (20, 'Mathew Seba', '1007840125', 'BSP', '012345', 20, 'valid'),
  (21, 'Manuba Kubai', '1010632800', 'BSP', '012345', 21, 'valid'),
  (22, 'Helen Gadubu', '1010632817', 'BSP', '012345', 22, 'valid'),
  (23, 'Kimaru Nauesa', '1010632825', 'BSP', '012345', 23, 'valid'),
  (24, 'Murray Bagari', '1010632833', 'BSP', '012345', 24, 'valid'),
  (25, 'Surumo Bagari', '1010632841', 'BSP', '012345', 25, 'valid')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 6. 2026 PAYMENT YEAR
-- ============================================================
INSERT INTO payment_years (id, year, total_budget, status) VALUES
  (1, 2026, 48644339.13, 'active')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 7. REGION DISTRIBUTIONS (2026)
-- Allocated amounts per region based on CMCA parameters
-- ============================================================
INSERT INTO region_distributions (payment_year_id, region_id, total_distribution_amount, status) VALUES
  (1, 1, 0.00, 'pending'),           -- Mine Villages (no direct allocation)
  (1, 2, 2380994.00, 'pending'),      -- North Ok Tedi
  (1, 3, 12246727.00, 'pending'),     -- Lower Ok Tedi
  (1, 4, 7930305.36, 'pending'),      -- Highway
  (1, 5, 10076677.42, 'pending'),     -- Middle Fly
  (1, 6, 5032328.35, 'pending'),      -- Suki Fly Gogo
  (1, 7, 4144744.00, 'pending'),      -- Manawete
  (1, 8, 4214996.00, 'pending'),      -- Kiwaba
  (1, 9, 3633966.00, 'pending')       -- Dudi
ON CONFLICT DO NOTHING;

-- ============================================================
-- 8. SAMPLE PAYMENT BATCH (Outstanding Batch 1)
-- ============================================================
INSERT INTO payment_batches (id, batch_number, payment_year_id, batch_type, description, total_payments, total_amount, status, created_at) VALUES
  (1, 'B-2026-000001', 1, 'outstanding', '2026 CMCA Outstanding Batch 1 - Account issues from previous year', 10, 125000.00, 'draft', NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 9. SAMPLE PAYMENT DISTRIBUTIONS (for first 5 households)
-- ============================================================
INSERT INTO payment_distributions (payment_year_id, region_id, village_id, household_id, person_id, household_population, per_capita_rate, total_amount, account_name, account_number, bank, branch_code, account_status) VALUES
  (1, 1, 1, 1, 1, 5, 500.00, 2500.00, 'Samau Kawa', '1010632717', 'BSP', '012345', 'valid'),
  (1, 1, 1, 2, 6, 5, 500.00, 2500.00, 'Kiritu Wedere', '1010632741', 'BSP', '012345', 'valid'),
  (1, 1, 1, 3, 11, 5, 500.00, 2500.00, 'Diwiri Segereba', '1014062861', 'BSP', '012345', 'valid'),
  (1, 1, 1, 4, 16, 2, 500.00, 1000.00, 'Daesa Samau', '1010632758', 'BSP', '012345', 'valid'),
  (1, 1, 2, 5, 18, 5, 500.00, 2500.00, 'Bagari Samuel', '7001967210', 'BSP', '012345', 'valid')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 10. SAMPLE PAYMENTS (linked to batch 1)
-- ============================================================
INSERT INTO payments (payment_year_id, batch_id, distribution_id, household_id, person_id, account_name, account_number, bank, branch_code, amount, payment_status) VALUES
  (1, 1, 1, 1, 1, 'Samau Kawa', '1010632717', 'BSP', '012345', 2500.00, 'pending'),
  (1, 1, 2, 2, 6, 'Kiritu Wedere', '1010632741', 'BSP', '012345', 2500.00, 'pending'),
  (1, 1, 3, 3, 11, 'Diwiri Segereba', '1014062861', 'BSP', '012345', 2500.00, 'pending'),
  (1, 1, 4, 4, 16, 'Daesa Samau', '1010632758', 'BSP', '012345', 1000.00, 'pending'),
  (1, 1, 5, 5, 18, 'Bagari Samuel', '7001967210', 'BSP', '012345', 2500.00, 'pending')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 11. SAMPLE PAYMENT ISSUES
-- ============================================================
INSERT INTO payment_issues (payment_year_id, household_id, issue_type, description, reported_by, contact_phone, status, priority) VALUES
  (1, 1, 'wrong_account', 'Bank account number does not match records', 'Samau Kawa', '+675 7123 4567', 'open', 'medium'),
  (1, 4, 'deceased', 'Account holder deceased - funds returned by bank', 'Daesa Samau', '+675 7234 5678', 'investigating', 'high'),
  (1, 7, 'missing_details', 'Missing branch code on bank account', 'Jaquilyn Bagari', '+675 7345 6789', 'open', 'low')
ON CONFLICT DO NOTHING;

-- ============================================================
-- 12. RESET SEQUENCES (so new inserts don't conflict)
-- ============================================================
SELECT setval('region_id_seq', (SELECT MAX(id) FROM region));
SELECT setval('village_id_seq', (SELECT MAX(id) FROM village));
SELECT setval('households_id_seq', (SELECT MAX(id) FROM households));
SELECT setval('people_id_seq', (SELECT MAX(id) FROM people));
SELECT setval('bank_accounts_id_seq', (SELECT MAX(id) FROM bank_accounts));
SELECT setval('payment_years_id_seq', (SELECT MAX(id) FROM payment_years));
SELECT setval('region_distributions_id_seq', (SELECT MAX(id) FROM region_distributions));
SELECT setval('payment_distributions_id_seq', (SELECT MAX(id) FROM payment_distributions));
SELECT setval('payment_batches_id_seq', (SELECT MAX(id) FROM payment_batches));
SELECT setval('payments_id_seq', (SELECT MAX(id) FROM payments));
SELECT setval('payment_issues_id_seq', (SELECT MAX(id) FROM payment_issues));

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================
-- Run these after seeding to confirm data:
-- SELECT 'regions' AS table_name, COUNT(*) AS count FROM region
-- UNION ALL SELECT 'villages', COUNT(*) FROM village
-- UNION ALL SELECT 'households', COUNT(*) FROM households
-- UNION ALL SELECT 'people', COUNT(*) FROM people
-- UNION ALL SELECT 'bank_accounts', COUNT(*) FROM bank_accounts
-- UNION ALL SELECT 'payment_years', COUNT(*) FROM payment_years
-- UNION ALL SELECT 'region_distributions', COUNT(*) FROM region_distributions;

-- Expected results:
-- regions: 9
-- villages: 25
-- households: 25
-- people: 97
-- bank_accounts: 25
-- payment_years: 1
-- region_distributions: 9