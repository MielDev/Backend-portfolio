'use strict';

const fs = require('fs');
const path = require('path');

exports.up = function (db, callback) {
  const sql = fs.readFileSync(path.join(__dirname, 'sqls', '20270101030000-add-project-case-study-up.sql'), 'utf8');
  db.runSql(sql, callback);
};

exports.down = function (db, callback) {
  const sql = fs.readFileSync(path.join(__dirname, 'sqls', '20270101030000-add-project-case-study-down.sql'), 'utf8');
  db.runSql(sql, callback);
};

exports._meta = { version: 1 };
