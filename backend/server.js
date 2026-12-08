require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'SwiftParcel API',
    status: 'ok'
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SwiftParcel backend running on port ${PORT}`);
  });
}

module.exports = app;
