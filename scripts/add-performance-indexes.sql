-- Índices recomendados para acelerar consultas por usuario y vehículo en Supabase (PostgreSQL).
-- Ejecuta este script una sola vez en el SQL Editor de tu proyecto Supabase.

CREATE INDEX IF NOT EXISTS idx_usercar_userid
  ON "UserCar" ("userId");

CREATE INDEX IF NOT EXISTS idx_servicehistory_usercarid
  ON "ServiceHistory" ("userCarId");

CREATE INDEX IF NOT EXISTS idx_maintenancetask_usercarid
  ON "MaintenanceTask" ("userCarId");

CREATE INDEX IF NOT EXISTS idx_maintenancecheck_usercarid
  ON "MaintenanceCheck" ("userCarId");

CREATE INDEX IF NOT EXISTS idx_reminder_usercarid_date
  ON "Reminder" ("userCarId", "date");

CREATE INDEX IF NOT EXISTS idx_fuellog_usercarid_date
  ON "FuelLog" ("userCarId", "date" DESC);

CREATE INDEX IF NOT EXISTS idx_cardocument_usercarid_created
  ON "CarDocument" ("userCarId", "createdAt" DESC);
