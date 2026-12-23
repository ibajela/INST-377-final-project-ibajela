const express = require('express');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv'); 

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Cli
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY; 

if (!supabaseUrl || !supabaseKey) {
  throw new Error ('Missing Supabase environment variables');
}
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey); 


app.get('/api/profiles', async (req, res) => {
  console.log('Attempting to retrieve student profiles');

  const { data, error } = await supabase
    .from('student_profiles')
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Received Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
}); 


app.post('/api/profiles', async (req, res) => {
  console.log('Attempting to add student profile');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const displayName = req.body.display_name;
  const major = req.body.major;
  const personalityType = req.body.personality_type;
  const academicGoal = req.body.academic_goal;
  const interests = req.body.interests;

  if (
    typeof displayName !== 'string' ||
    !displayName.trim() ||
    typeof major !== 'string' ||
    !major.trim()
  ) {
    return res.status(400).json({
      message: 'Display name and major are required'
    });
  }

  const { data, error } = await supabase
    .from('student_profiles')
    .insert([
      {
        display_name: displayName.trim(),
        major: major.trim(),
        personality_type: personalityType || null,
        academic_goal: academicGoal || null,
        interests: interests || null
      }
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);

    return res.status(500).json({
      message: 'An error occurred when attempting to save your data'
    });
  }

  console.log(`Saved Data: ${JSON.stringify(data)}`);

  return res.status(201).json(data);
});

app.get('/api/personality/questions', async (req, res) => {
  try {
    const response = await fetch(
      'https://personality.fyi/api/v1/test/items'
    );

    if (!response.ok) {
      return res.status(500).json({
        message: 'Could not retrieve personality questions'
      });
    }

    const data = await response.json();
    

    res.json(data);
    

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: 'An error occurred when retrieving questions'
    });
  }
});

app.post('/api/personality/score', async (req, res) => {
  try {
    const answers = req.body.answers;

    if (
      !Array.isArray(answers) ||
      answers.length !== 32 ||
      !answers.every(answer =>
        Number.isInteger(answer) && answer >= 1 && answer <= 5
      )
    ) {
      return res.status(400).json({
        message: 'Please submit answers to response'
      });
    }

    const response = await fetch(
      'https://personality.fyi/api/v1/test/score',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ answers })
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        message: 'Could not calculate personality result'
      });
    }

    const result = await response.json();

    return res.json(result);

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: 'An error occurred while calculating personality result'
    });
  }
});  

app.get('/api/personality/types', async (req, res) => {
  try {
    const response = await fetch(
      'https://personality.fyi/api/v1/types'
    );

    if (!response.ok) {
      return res.status(500).json({
        message: 'Could not retrieve personality types'
      });
    }

    const data = await response.json();

    return res.json(data);

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: 'An error occurred when retrieving personality types'
    });
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
