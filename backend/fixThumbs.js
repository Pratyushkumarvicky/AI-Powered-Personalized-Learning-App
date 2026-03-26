const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Course = require('./models/Course');

dotenv.config();

const fallbackImages = [
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80',
  'https://images.unsplash.com/photo-1515378960530-7c0da622a4fa?w=800&q=80'
];

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB Connected for Thumbnails Update');
    const courses = await Course.find({ $or: [{ thumbnail: { $exists: false } }, { thumbnail: '' }, { thumbnail: null }] });
    
    let updatedCount = 0;
    for (let i = 0; i < courses.length; i++) {
        courses[i].thumbnail = fallbackImages[i % fallbackImages.length];
        await courses[i].save();
        updatedCount++;
    }
    
    console.log(`✅ Successfully injected robust thumbnail URLs into ${updatedCount} existing courses.`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
