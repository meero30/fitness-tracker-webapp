const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/fitness_tracker', { useNewUrlParser: true, useUnifiedTopology: true });

const Schema = mongoose.Schema;

const workoutSchema = new Schema({
  date: { type: Date, default: Date.now },
  type: { type: String, required: true },
  duration: { type: String, required: true },
  calories_burned : { type: Number }
});

const userSchema = new Schema({
username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  name: String,
  height: Number,
  weight: Number,
  sex: String,
  calories: [{ date: Date, food: String, amount: Number }],
  workouts: [workoutSchema],
  steps: [{ date: Date, count: Number }]
});


const User = mongoose.model('User', userSchema);

module.exports = User;



// Routes
app.post('/api/register', async (req, res) => {
	console.log('Received registration request:', req.body);
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = new User({
      username: req.body.username,
      password: hashedPassword
    });
    await user.save();
    res.status(201).send({ message: 'User registered successfully', userId: user._id });
  } catch (error) {
	console.log('Error', error.message);
    res.status(400).send(error);
  }
});

app.post('/api/login', async (req, res) => {
	console.log('Received registration request:', req.body);
  try {
    const user = await User.findOne({ username: req.body.username });
    if (!user) return res.status(404).send('No user found.');
    
    const passwordIsValid = await bcrypt.compare(req.body.password, user.password);
    if (!passwordIsValid) return res.status(401).send({ message: 'Invalid password' });
    
    res.status(200).send({ message: 'Login successful', userId: user._id });
  } catch (error) {
	console.log('Error', error.message);
    res.status(500).send(error);
  }
});

app.get('/api/user/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) return res.status(404).send('No user found.');
    res.status(200).send(user);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.post('/api/user/:userId/update-profile', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.userId, {
      name: req.body.name,
      height: req.body.height,
      weight: req.body.weight,
      sex: req.body.sex
    }, { new: true }).select('-password');
    res.send({ message: 'Profile updated successfully', user });
  } catch (error) {
    res.status(400).send(error);
  }
});


app.post('/api/user/:userId/log-calories', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    user.calories.push({ date: new Date(), food: req.body.food , amount: req.body.amount });
    await user.save();
    res.send({ message: 'Calories logged successfully' });
  } catch (error) {
    res.status(400).send(error);
  }
});


app.post('/api/user/:userId/log-workout', async (req, res) => {
	console.log('Received data:', req.body); // Log the received data
  try {
    const user = await User.findById(req.params.userId);
    user.workouts.push({ date: new Date(), type: req.body.type, duration: Number(req.body.duration) , calories_burned : Number(req.body.calories_burned) });
    await user.save();
    res.send({ message: 'Workout logged successfully' });
  } catch (error) {
	console.log('Error', error.message);
    res.status(400).send(error);
  }
});


app.post('/api/user/:userId/log-steps/', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    user.steps.push({ date: new Date(), count: req.body.count });
    await user.save();
    res.send({ message: 'Steps logged successfully' });
  } catch (error) {
	console.log('Error', error.message);
    res.status(400).send(error);
  }
});

function calculateBMI(weight, height) {
  return (weight / ((height / 100) ** 2)).toFixed(1);
}

app.get('/api/user/:userId/calculate-bmi', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const bmi = calculateBMI(user.weight, user.height);
    res.send({ bmi });
  } catch (error) {
    res.status(400).send(error);
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
