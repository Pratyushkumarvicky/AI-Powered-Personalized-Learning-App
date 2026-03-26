const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Poster = require('./models/Poster');

dotenv.config();

const seedPosters = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    await Poster.deleteMany({});
    
    const posters = [
      {
        title: 'Python Bootcamp 2026',
        description: 'Join our comprehensive 4-week Python bootcamp. Learn from industry experts and build scalable applications.',
        image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80',
        redirectUrl: 'https://example.com/python',
        priority: 10,
        isActive: true,
      },
      {
        title: 'Mastering System Design',
        description: 'Crack top tech interviews with our advanced System Design masterclass. Covers microservices, databases, and scaling.',
        image: 'https://images.unsplash.com/photo-1623282033815-40b05d96c903?w=800&q=80',
        redirectUrl: 'https://example.com/system-design',
        priority: 5,
        isActive: true,
      },
      {
        title: 'AI Hackathon: Build with Gemini',
        description: 'Compete with developers worldwide to build the most innovative AI applications using Google Gemini. Huge prizes await!',
        image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
        redirectUrl: 'https://example.com/hackathon',
        priority: 8,
        isActive: true,
      },
      {
        title: 'Cybersecurity Masterclass',
        description: 'Learn ethical hacking, penetration testing, and network security from elite industry practitioners.',
        image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
        redirectUrl: 'https://example.com/cybersecurity',
        priority: 9,
        isActive: true,
      },
      {
        title: 'Cloud Computing with AWS & Azure',
        description: 'Scale your career to the cloud. Hands-on deployment, auto-scaling, and serverless architecture principles.',
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
        redirectUrl: 'https://example.com/cloud',
        priority: 7,
        isActive: true,
      }
    ];

    await Poster.insertMany(posters);
    console.log('✅ Seeded 3 sample posters');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedPosters();
