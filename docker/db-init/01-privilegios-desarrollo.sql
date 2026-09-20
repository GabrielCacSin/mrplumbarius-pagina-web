-- Solo desarrollo: `prisma migrate dev` necesita crear una base sombra.
GRANT CREATE, ALTER, DROP, REFERENCES ON *.* TO 'erp'@'%';
GRANT ALL PRIVILEGES ON `prisma\_migrate\_shadow\_db\_%`.* TO 'erp'@'%';
FLUSH PRIVILEGES;
