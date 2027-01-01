ALTER TABLE messages
  MODIFY COLUMN status ENUM('unread', 'read', 'archived', 'starred') DEFAULT 'unread';
