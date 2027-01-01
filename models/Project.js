const db = require('../config/db');
const { parseArray } = require('../utils/json');

// Le formulaire envoie '1' ou '0' ; null = non précisé.
const toFlag = (value) =>
  value === undefined || value === null ? null : ['1', 'true'].includes(String(value)) ? 1 : 0;

class Project {
  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM projects ORDER BY created_at DESC');
    return rows.map((row) => ({ ...row, tags: parseArray(row.tags) }));
  }

  static async getById(id) {
    const [rows] = await db.execute('SELECT * FROM projects WHERE id = ?', [id]);
    if (rows[0]) rows[0].tags = parseArray(rows[0].tags);
    return rows[0];
  }

  static async create(data) {
    const { title, description, image, github_url, demo_url, tags, cat, status, year, featured, context, my_role, outcome } = data;
    const [result] = await db.execute(
      'INSERT INTO projects (title, description, image, github_url, demo_url, tags, cat, status, year, featured, context, my_role, outcome) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        title,
        description,
        image,
        github_url,
        demo_url,
        JSON.stringify(tags || []),
        cat,
        status || 'live',
        year,
        toFlag(featured) ?? 0,
        context || null,
        my_role || null,
        outcome || null,
      ]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const { title, description, image, github_url, demo_url, tags, cat, status, year, featured, context, my_role, outcome } = data;

    let query =
      'UPDATE projects SET title = ?, description = ?, github_url = ?, demo_url = ?, tags = ?, cat = ?, status = ?, year = ?, featured = COALESCE(?, featured), context = COALESCE(?, context), my_role = COALESCE(?, my_role), outcome = COALESCE(?, outcome)';
    const params = [
      title,
      description,
      github_url,
      demo_url,
      JSON.stringify(tags || []),
      cat,
      status,
      year,
      toFlag(featured),
      context ?? null,
      my_role ?? null,
      outcome ?? null,
    ];

    if (image) {
      query += ', image = ?';
      params.push(image);
    }

    query += ' WHERE id = ?';
    params.push(id);

    await db.execute(query, params);
  }

  static async delete(id) {
    await db.execute('DELETE FROM projects WHERE id = ?', [id]);
  }

  static async incrementViews(id) {
    await db.execute('UPDATE projects SET views = views + 1 WHERE id = ?', [id]);
  }
}

module.exports = Project;
