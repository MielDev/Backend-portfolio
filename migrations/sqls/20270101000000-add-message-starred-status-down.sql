-- Les favoris redeviennent des messages lus avant le retrait du statut
UPDATE messages SET status = 'read' WHERE status = 'starred';

ALTER TABLE messages
  MODIFY COLUMN status ENUM('unread', 'read', 'archived') DEFAULT 'unread';
