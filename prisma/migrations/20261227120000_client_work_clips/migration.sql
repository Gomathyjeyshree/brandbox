-- Service photos and clips made from real client work. Anything already changed in the admin is left alone.
UPDATE "Service" SET "imageUrl" = '/showcase/work-events.jpg' WHERE "slug" = 'event-planning' AND "imageUrl" = '/showcase/panel-events.jpg';
UPDATE "Service" SET "videoUrl" = '/video/work-events.mp4' WHERE "slug" = 'event-planning' AND "videoUrl" = '/video/service-events.mp4';
UPDATE "Service" SET "imageUrl" = '/showcase/work-branding.jpg' WHERE "slug" = 'branding' AND "imageUrl" = '/showcase/panel-branding.jpg';
UPDATE "Service" SET "videoUrl" = '/video/work-branding.mp4' WHERE "slug" = 'branding' AND "videoUrl" = '/video/service-branding.mp4';
UPDATE "Service" SET "imageUrl" = '/showcase/work-exhibitions.jpg' WHERE "slug" = 'exhibitions' AND "imageUrl" = '/showcase/panel-exhibitions.jpg';
UPDATE "Service" SET "videoUrl" = '/video/work-exhibitions.mp4' WHERE "slug" = 'exhibitions' AND "videoUrl" = '/video/service-exhibitions.mp4';
UPDATE "Service" SET "imageUrl" = '/showcase/work-activation.jpg' WHERE "slug" = 'brand-activation' AND "imageUrl" = '/showcase/panel-btl.jpg';
UPDATE "Service" SET "videoUrl" = '/video/work-activation.mp4' WHERE "slug" = 'brand-activation' AND "videoUrl" = '/video/service-btl.mp4';
UPDATE "Service" SET "imageUrl" = '/showcase/work-digital.jpg' WHERE "slug" = 'digital-marketing' AND "imageUrl" = '/showcase/digital-feed.jpg';
UPDATE "Service" SET "videoUrl" = '/video/work-digital.mp4' WHERE "slug" = 'digital-marketing' AND "videoUrl" = '/video/service-digital.mp4';
