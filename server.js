import dotenv from 'dotenv';

dotenv.config();
import app from './src/app.js';


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Ticket Booking server listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`API Base URL: http://localhost:${PORT}/api/v1`);
});
