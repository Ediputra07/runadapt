-- RunAdapt #22. Hanya metadata public, tanpa isi tabel atau identitas proyek.
-- Acuan docs/database/erd.dbml. ! berarti wajib, ? berarti nullable.
-- Urutan kolom diabaikan. Tabel migrasi internal Laravel dikecualikan.
WITH erd(tabel, daftar) AS (
  VALUES
    ('users', 'id=bigint! name=varchar(255)! email=varchar(255)! email_verified_at=timestamp? password=varchar(255)! remember_token=varchar(100)? created_at=timestamp? updated_at=timestamp? role=varchar(255)!'),
    ('password_reset_tokens', 'email=varchar(255)! token=varchar(255)! created_at=timestamp?'),
    ('sessions', 'id=varchar(255)! user_id=bigint? ip_address=varchar(45)? user_agent=text? payload=text! last_activity=integer!'),
    ('cache', 'key=varchar(255)! value=text! expiration=bigint!'),
    ('cache_locks', 'key=varchar(255)! owner=varchar(255)! expiration=bigint!'),
    ('jobs', 'id=bigint! queue=varchar(255)! payload=text! attempts=smallint! reserved_at=integer? available_at=integer! created_at=integer!'),
    ('job_batches', 'id=varchar(255)! name=varchar(255)! total_jobs=integer! pending_jobs=integer! failed_jobs=integer! failed_job_ids=text! options=text? cancelled_at=integer? created_at=integer! finished_at=integer?'),
    ('failed_jobs', 'id=bigint! uuid=varchar(255)! connection=varchar(255)! queue=varchar(255)! payload=text! exception=text! failed_at=timestamp!'),
    ('personal_access_tokens', 'id=bigint! tokenable_type=varchar(255)! tokenable_id=bigint! name=text! token=varchar(64)! abilities=text? last_used_at=timestamp? expires_at=timestamp? created_at=timestamp? updated_at=timestamp?'),
    ('runner_profiles', 'id=bigint! user_id=bigint! track=varchar(255)! level=varchar(255)! sessions_per_week=smallint! recovery_cleared=boolean? onboarded_at=timestamp? created_at=timestamp? updated_at=timestamp?'),
    ('training_plans', 'id=bigint! user_id=bigint! track=varchar(255)! level=varchar(255)! start_date=date! weeks=smallint! status=varchar(255)! created_at=timestamp? updated_at=timestamp?'),
    ('plan_sessions', 'id=bigint! training_plan_id=bigint! scheduled_date=date! type=varchar(255)! target_distance_km=decimal(5,2)? target_duration_min=smallint? intensity=varchar(255)! status=varchar(255)! created_at=timestamp? updated_at=timestamp?'),
    ('run_logs', 'id=bigint! user_id=bigint! plan_session_id=bigint? run_date=date! distance_km=decimal(5,2)! duration_min=smallint! rpe=smallint! source=varchar(255)! created_at=timestamp? updated_at=timestamp?'),
    ('daily_checkins', 'id=bigint! user_id=bigint! checkin_date=date! sleep_hours=decimal(3,1)! fatigue=smallint! pain=smallint! available_minutes=smallint! created_at=timestamp? updated_at=timestamp?'),
    ('adaptation_events', 'id=bigint! user_id=bigint! plan_session_id=bigint? rule_code=varchar(10)! action=varchar(255)! reason=text! before=json? after=json? created_at=timestamp? updated_at=timestamp?')
), kolom_erd AS (
  SELECT tabel, split_part(item, '=', 1) AS kolom, split_part(item, '=', 2) AS tipe
  FROM erd CROSS JOIN LATERAL unnest(string_to_array(daftar, ' ')) AS v(item)
), kolom_db AS (
  SELECT table_name::text AS tabel, column_name::text AS kolom,
    CASE data_type
      WHEN 'character varying' THEN 'varchar(' || character_maximum_length || ')'
      WHEN 'timestamp without time zone' THEN 'timestamp'
      WHEN 'numeric' THEN 'decimal(' || numeric_precision || ',' || numeric_scale || ')'
      ELSE data_type
    END || CASE is_nullable WHEN 'NO' THEN '!' ELSE '?' END AS tipe
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name <> 'migrations'
), fk_erd(tabel, kolom, induk, tujuan, aksi) AS (
  VALUES
    ('runner_profiles', 'user_id', 'users', 'id', 'cascade'),
    ('training_plans', 'user_id', 'users', 'id', 'cascade'),
    ('plan_sessions', 'training_plan_id', 'training_plans', 'id', 'cascade'),
    ('run_logs', 'user_id', 'users', 'id', 'cascade'),
    ('run_logs', 'plan_session_id', 'plan_sessions', 'id', 'set null'),
    ('daily_checkins', 'user_id', 'users', 'id', 'cascade'),
    ('adaptation_events', 'user_id', 'users', 'id', 'cascade'),
    ('adaptation_events', 'plan_session_id', 'plan_sessions', 'id', 'set null')
), fk_db AS (
  SELECT t.relname::text AS tabel, a.attname::text AS kolom,
    CASE WHEN pn.nspname = 'public' THEN p.relname::text
         ELSE pn.nspname || '.' || p.relname END AS induk,
    b.attname::text AS tujuan,
    CASE k.confdeltype WHEN 'c' THEN 'cascade' WHEN 'n' THEN 'set null'
      WHEN 'r' THEN 'restrict' WHEN 'd' THEN 'set default' ELSE 'no action' END AS aksi
  FROM pg_constraint k
  JOIN pg_class t ON t.oid = k.conrelid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  JOIN pg_class p ON p.oid = k.confrelid
  JOIN pg_namespace pn ON pn.oid = p.relnamespace
  JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = k.conkey[1]
  JOIN pg_attribute b ON b.attrelid = p.oid AND b.attnum = k.confkey[1]
  WHERE n.nspname = 'public' AND k.contype = 'f' AND t.relname <> 'migrations'
), beda AS (
  SELECT 'kolom' AS jenis, tabel, kolom, e.tipe AS erd, d.tipe AS aktual
  FROM kolom_erd e FULL JOIN kolom_db d USING (tabel, kolom)
  WHERE e.tipe IS DISTINCT FROM d.tipe
  UNION ALL
  SELECT 'FK', tabel, kolom, e.induk || '.' || e.tujuan || ' ' || e.aksi,
    d.induk || '.' || d.tujuan || ' ' || d.aksi
  FROM fk_erd e FULL JOIN fk_db d USING (tabel, kolom)
  WHERE (e.induk, e.tujuan, e.aksi) IS DISTINCT FROM (d.induk, d.tujuan, d.aksi)
)
SELECT 'ringkasan' AS jenis, 'public' AS tabel, 'tabel / kolom / FK' AS kolom,
  (SELECT count(*) FROM erd) || ' / ' || (SELECT count(*) FROM kolom_erd) || ' / ' ||
    (SELECT count(*) FROM fk_erd) AS erd,
  (SELECT count(DISTINCT tabel) FROM kolom_db) || ' / ' || (SELECT count(*) FROM kolom_db)
    || ' / ' || (SELECT count(*) FROM fk_db) AS aktual
UNION ALL
SELECT * FROM beda
ORDER BY jenis DESC, tabel, kolom;
