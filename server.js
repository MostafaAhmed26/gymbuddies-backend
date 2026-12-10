const { app } = require('./index.js');
const bcrypt = require('bcrypt');
const { 
  db, 
  createUserTable, 
  createPostTable,
  createLikeTable,
  createCommentTable,
  createJoinRequestTable } = require('./db.js');
const dotenv = require('dotenv');
dotenv.config();

// Sample data
async function insertSampleData() {
  const [rows] = await db.query('SELECT COUNT(*) AS TOTAL FROM USERS');
  if (rows[0].TOTAL > 0) {
    return;
  }

  const adminPassword = await bcrypt.hash('Admin#2026', 12);
  const userPassword = await bcrypt.hash('User#2026', 12);

  // 1 admin and 3 users
  await db.query(`INSERT INTO USERS (USERNAME, EMAIL, PASSWORD, ROLE) VALUES
    (?, ?, ?, 'admin'), (?, ?, ?, 'user'), (?, ?, ?, 'user'), (?, ?, ?, 'user')`,
    ['admin', 'admin@gymbuddies.test', adminPassword,
     'sara_lifts', 'sara@gymbuddies.test', userPassword,
     'omar_runs', 'omar@gymbuddies.test', userPassword,
     'mona_fit', 'mona@gymbuddies.test', userPassword]);

  // 4 sessions
  await db.query(`INSERT INTO POSTS (USER_ID, TITLE, DESCRIPTION, GYM_NAME, SESSION_DATE, SPOTS) VALUES
    (2, 'Leg day at Golds', 'Squats and lunges, all levels welcome', 'Golds Gym Maadi', DATE_ADD(NOW(), INTERVAL 3 DAY), 3),
    (3, 'Sunrise 10K run', 'Easy pace run along the Nile', 'Zamalek Club', DATE_ADD(NOW(), INTERVAL 5 DAY), 2),
    (4, 'HIIT for beginners', 'Short circuit, bring water', 'Smart Gym Dokki', DATE_ADD(NOW(), INTERVAL 7 DAY), 1),
    (2, 'Deadlift technique', 'Working on form with light weight', 'Golds Gym Maadi', DATE_ADD(NOW(), INTERVAL 9 DAY), 2)`);

    await db.query('INSERT INTO POST_LIKES (USER_ID, POST_ID) VALUES (3, 1), (4, 1), (2, 2), (3, 4)');

    await db.query(`INSERT INTO COMMENTS (USER_ID, POST_ID, BODY) VALUES
    (3, 1, 'Count me in for the squats!'), (4, 1, 'What time exactly?'), (2, 2, 'Too early for me')`);

    await db.query(`INSERT INTO JOIN_REQUESTS (USER_ID, POST_ID, STATUS) VALUES
    (3, 1, 'accepted'), (4, 1, 'pending'), (2, 2, 'pending')`);

  console.log('Sample data inserted.');
}

async function startServer() {
  try {
    await db.query(createUserTable);
    console.log('Users table created or already exists.');
    
    await db.query(createPostTable);
    console.log('Posts table created or already exists.');

    await db.query(createLikeTable);
    console.log('Post likes table created or already exists.');

    await db.query(createCommentTable);
    console.log('Comments table created or already exists.');

    await db.query(createJoinRequestTable);
    console.log('Join requests table created or already exists.');

    await insertSampleData();

    app.listen(process.env.PORT, process.env.HOSTNAME, () => {
      console.log(`Server is running at http://${process.env.HOSTNAME}:${process.env.PORT}`);
    });
  } catch (error) {
    console.error('Error initializing the database:', error);
    process.exitCode = 1;
    await db.end(); 
  }
}

startServer();