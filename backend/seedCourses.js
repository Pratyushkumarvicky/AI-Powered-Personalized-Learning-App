require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('./models/Course');
const Lesson = require('./models/Lesson');
const User = require('./models/User');

const categories = [
  {
    name: "Computer Science & Engineering (CSE)",
    courses: [
      "Data Structures and Algorithms", "Operating Systems", "Database Management Systems",
      "Computer Networks", "Software Engineering", "Artificial Intelligence",
      "Machine Learning", "Deep Learning", "Cyber Security",
      "Cloud Computing", "Web Development (Full Stack)", "Mobile App Development"
    ]
  },
  {
    name: "Electronics & Communication Engineering (ECE)",
    courses: [
      "Digital Electronics", "Analog Circuits", "Signals and Systems",
      "Communication Systems", "Microprocessors and Microcontrollers",
      "Embedded Systems", "VLSI Design", "Wireless Communication"
    ]
  },
  {
    name: "Mechanical Engineering",
    courses: [
      "Engineering Mechanics", "Thermodynamics", "Fluid Mechanics",
      "Heat Transfer", "Machine Design", "Manufacturing Technology"
    ]
  },
  {
    name: "Civil Engineering",
    courses: [
      "Structural Analysis", "Concrete Technology", "Geotechnical Engineering",
      "Transportation Engineering", "Environmental Engineering"
    ]
  },
  {
    name: "Electrical Engineering (EEE)",
    courses: [
      "Electrical Circuits", "Power Systems", "Control Systems",
      "Electrical Machines", "Power Electronics"
    ]
  },
  {
    name: "Business & Management",
    courses: [
      "Principles of Management", "Marketing Management", "Financial Management",
      "Human Resource Management", "Business Analytics"
    ]
  },
  {
    name: "Artificial Intelligence & Data Science",
    courses: [
      "Data Science Fundamentals", "Big Data Analytics", "Natural Language Processing", "Computer Vision"
    ]
  },
  {
    name: "General & Interdisciplinary",
    courses: [
      "Engineering Mathematics", "Engineering Physics", "Engineering Chemistry",
      "Technical Communication", "Professional Ethics"
    ]
  }
];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

const generateCourseCode = (title, index) => {
  const prefix = title.split(' ').map(w => w[0]).join('').substring(0, 3).toUpperCase();
  return `${prefix}${100 + index}`;
};

const seedData = async () => {
  try {
    // Requires a connected database and at least one admin user
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error('No admin user found. Please start the server once to automatically seed the admin user, or register one.');
      process.exit(1);
    }
    
    console.log('Deleting old courses and lessons...');
    await Course.deleteMany({});
    await Lesson.deleteMany({});
    
    console.log('Seeding new courses...');
    let courseCount = 0;
    
    for (const category of categories) {
      for (let i = 0; i < category.courses.length; i++) {
        const title = category.courses[i];
        
        // Randomly assign free or paid (approx 40% free)
        const isFree = Math.random() < 0.4;
        const price = isFree ? 0 : Math.floor(Math.random() * 4000) + 999; // Price between ₹999 and ₹4999
        
        const course = new Course({
          title,
          description: `Comprehensive course on ${title}. Learn all the core concepts, advanced techniques, and practical applications required to master this subject. Includes video lectures, quizzes, and live doubt-solving sessions.`,
          courseCode: generateCourseCode(title, courseCount),
          category: category.name,
          thumbnail: `https://source.unsplash.com/800x600/?education,${title.split(' ')[0]}`,
          price,
          isFree,
          isPublished: true,
          difficulty: ['beginner', 'intermediate', 'advanced'][Math.floor(Math.random() * 3)],
          teachers: [adminUser._id],
          createdBy: adminUser._id,
          tags: [title.split(' ')[0], "Engineering", "University"]
        });
        
        await course.save();
        
        // Add 1 introductory video lesson
        const lesson = new Lesson({
          title: `Introduction to ${title}`,
          content: `Welcome to the first lesson of ${title}. In this video, we cover the fundamentals and lay the groundwork for the rest of the course.`,
          type: 'video',
          videoUrl: 'https://www.youtube.com/watch?v=2xc1w7lSgG4', // Generic educational video placeholder (Physics Wallah style)
          course: course._id,
          order: 1,
          duration: Math.floor(Math.random() * 45) + 15, // 15 to 60 minutes
          createdBy: adminUser._id
        });
        
        await lesson.save();
        
        // Link lesson to course
        course.lessons.push(lesson._id);
        await course.save();
        
        courseCount++;
      }
    }
    
    console.log(`Successfully seeded ${courseCount} courses across ${categories.length} categories!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);
