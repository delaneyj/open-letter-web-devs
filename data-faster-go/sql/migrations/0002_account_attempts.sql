CREATE TABLE account_attempts(id INTEGER PRIMARY KEY, address TEXT NOT NULL, action TEXT NOT NULL, attempted_at REAL NOT NULL);
CREATE INDEX account_attempts_by_time ON account_attempts(attempted_at);
CREATE INDEX account_attempts_by_client ON account_attempts(address, action);
