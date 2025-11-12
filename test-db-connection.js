const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('Testing MongoDB connection...');
    console.log('MONGODB_URI:', process.env.MONGODB_URI);
    
   
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(' Connected to MongoDB successfully!');
    console.log(` Host: ${conn.connection.host}`);
    console.log(` Database: ${conn.connection.name}`);
    
  
    const testCollection = await mongoose.connection.db.listCollections().toArray();
    console.log(' Available collections:', testCollection.map(c => c.name));
    

    await mongoose.connection.close();
    console.log('Connection closed');
  } catch (error) {
    console.error(' Connection failed:', error.message);
  }
}

testConnection();