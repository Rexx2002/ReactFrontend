-- Script para actualizar las URLs de imágenes de los juegos
-- Opción 1: URLs locales (imágenes en public/games/)

UPDATE games SET image_url = '/games/cyberpunk2077.jpg' WHERE title LIKE '%Cyberpunk%';
UPDATE games SET image_url = '/games/witcher3.jpg' WHERE title LIKE '%Witcher%';
UPDATE games SET image_url = '/games/gta5.jpg' WHERE title LIKE '%Grand Theft Auto%';
UPDATE games SET image_url = '/games/rdr2.jpg' WHERE title LIKE '%Red Dead%';
UPDATE games SET image_url = '/games/minecraft.jpg' WHERE title LIKE '%Minecraft%';
UPDATE games SET image_url = '/games/fortnite.jpg' WHERE title LIKE '%Fortnite%';
UPDATE games SET image_url = '/games/valorant.jpg' WHERE title LIKE '%Valorant%';
UPDATE games SET image_url = '/games/lol.jpg' WHERE title LIKE '%League of Legends%';
UPDATE games SET image_url = '/games/apex.jpg' WHERE title LIKE '%Apex%';
UPDATE games SET image_url = '/games/cod.jpg' WHERE title LIKE '%Call of Duty%';
UPDATE games SET image_url = '/games/fifa.jpg' WHERE title LIKE '%FIFA%';
UPDATE games SET image_url = '/games/elden.jpg' WHERE title LIKE '%Elden%';
UPDATE games SET image_url = '/games/horizon.jpg' WHERE title LIKE '%Horizon%';
UPDATE games SET image_url = '/games/god-of-war.jpg' WHERE title LIKE '%God of War%';
