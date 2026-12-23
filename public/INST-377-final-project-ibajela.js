
let profileSwiper;
let personalityChart;

let personalityQuestions = [];
let personalityAnswers = [];
let personalityTypes = [];

let currentQuestion = 0;




async function getStudentProfiles() {
    const profileList = document.getElementById('student-profile-list');

    try {
        const response = await fetch('/api/profiles');

        if (!response.ok) {
            throw new Error('Could not retrieve student profiles');
        }

        const resultJson = await response.json();

        profileList.innerHTML = '';

        resultJson.forEach((profile) => {
            const profileCard = document.createElement('div');

            profileCard.classList.add('swiper-slide');

            profileCard.innerHTML = `
                <h3>${profile.display_name}</h3>
                <p><strong>Major:</strong> ${profile.major}</p>
                <p><strong>Personality Type:</strong> ${profile.personality_type || 'Not provided'}</p>
                <p><strong>Academic Goal:</strong> ${profile.academic_goal || 'Not provided'}</p>
                <p><strong>Interests:</strong> ${profile.interests || 'Not provided'}</p>
            `;

            profileList.appendChild(profileCard);
        });

        console.log('Student profiles successfully displayed');

        initializeSwiper();

    } catch (error) {
        console.log('Error retrieving profiles:', error);
        profileList.innerHTML = '<p>Unable to load student profiles.</p>';
    }
}




function initializeSwiper() {
    if (profileSwiper) {
        profileSwiper.destroy(true, true);
    }

    profileSwiper = new Swiper('.swiper', {
        slidesPerView: 1,
        spaceBetween: 20,

        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev'
        },

        breakpoints: {
            768: {
                slidesPerView: 2
            }
        }
    });
}




function createStudentProfile() {
    const profileForm = document.getElementById('student-profile-form');

    profileForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const newProfile = {
            display_name: document.getElementById('student_display_name').value,
            major: document.getElementById('major').value,
            personality_type: document.getElementById('personaility_type').value,
            academic_goal: document.getElementById('academic_goal').value,
            interests: document.getElementById('interests').value
        };

        try {
            const response = await fetch('/api/profiles', {
                method: 'POST',
                body: JSON.stringify(newProfile),
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Could not save student profile');
            }

            alert('Your profile was created!');

            profileForm.reset();

            await getStudentProfiles();

        } catch (error) {
            console.log('Error saving profile:', error);
            alert('Unable to create your profile. Please try again.');
        }
    });
}




async function getPersonalityQuestions() {
    const questionArea = document.getElementById('personality-questions');

    try {
        const response = await fetch('/api/personality/questions');

        if (!response.ok) {
            throw new Error('Could not retrieve personality questions');
        }

        const resultJson = await response.json();

        personalityQuestions = resultJson.items;

        personalityAnswers = new Array(personalityQuestions.length).fill(null);

        displayPersonalityQuestion();

    } catch (error) {
        console.log('Error retrieving questions:', error);
        questionArea.textContent = 'Unable to load personality questions.';
    }
}




function displayPersonalityQuestion() {
    const questionArea = document.getElementById('personality-questions');

    const previousButton = document.getElementById('previous-question');
    const nextButton = document.getElementById('next-question');
    const submitButton = document.getElementById('submit');

    const question = personalityQuestions[currentQuestion];

    questionArea.innerHTML = '';

    const questionHeading = document.createElement('h3');

    questionHeading.textContent = `Question ${currentQuestion + 1} of ${personalityQuestions.length}`;

    const questionText = document.createElement('p');

    questionText.textContent = question.statement;

    questionArea.appendChild(questionHeading);
    questionArea.appendChild(questionText);

    const answerLabels = [
        'Strongly disagree',
        'Slightly disagree',
        'Neutral / unsure',
        'Slightly agree',
        'Strongly agree'
    ];

    answerLabels.forEach((answer, index) => {
        const label = document.createElement('label');

        const radioButton = document.createElement('input');

        radioButton.type = 'radio';
        radioButton.name = 'personality-answer';
        radioButton.value = index + 1;

        if (personalityAnswers[currentQuestion] === index + 1) {
            radioButton.checked = true;
        }

        radioButton.addEventListener('change', () => {
            personalityAnswers[currentQuestion] = index + 1;
        });

        label.appendChild(radioButton);

        label.appendChild(
            document.createTextNode(`${index + 1} - ${answer}`)
        );

        questionArea.appendChild(label);
    });

    previousButton.disabled = currentQuestion === 0;

    nextButton.hidden = currentQuestion === personalityQuestions.length - 1;

    submitButton.hidden = currentQuestion !== personalityQuestions.length - 1;
}




function initializePersonalityQuiz() {
    const previousButton = document.getElementById('previous-question');
    const nextButton = document.getElementById('next-question');
    const submitButton = document.getElementById('submit');

    previousButton.addEventListener('click', () => {
        if (currentQuestion > 0) {
            currentQuestion--;

            displayPersonalityQuestion();
        }
    });

    nextButton.addEventListener('click', () => {
        if (personalityAnswers[currentQuestion] === null) {
            alert('Please select an answer before continuing.');

            return;
        }

        if (currentQuestion < personalityQuestions.length - 1) {
            currentQuestion++;

            displayPersonalityQuestion();
        }
    });

    submitButton.addEventListener('click', submitPersonalityQuiz);

    getPersonalityQuestions();
}




async function getPersonalityTypes() {
    try {
        const response = await fetch('/api/personality/types');

        if (!response.ok) {
            throw new Error('Could not retrieve personality types');
        }

        const resultJson = await response.json();

        personalityTypes = resultJson.types;

        console.log('Personality types:', personalityTypes);

    } catch (error) {
        console.log('Error retrieving personality types:', error);
    }
}



async function submitPersonalityQuiz() {

    if (personalityAnswers.some(answer => answer === null)) {
        alert('Please answer all 32 questions.');

        return;
    }

    try {
        const response = await fetch('/api/personality/score', {
            method: 'POST',

            body: JSON.stringify({
                answers: personalityAnswers
            }),

            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Could not calculate personality results');
        }

        const resultJson = await response.json();

        console.log('Personality results:', resultJson);

        const resultsArea = document.getElementById('personality-results');

        const typeArea = document.getElementById('personality-type');

        const descriptionArea = document.getElementById('personality-description');

        typeArea.textContent = `Your Personality Type: ${resultJson.type}`;

        descriptionArea.textContent =
            `Your personality type is ${resultJson.type}.`;

        createPersonalityChart(resultJson.scores);

        resultsArea.style.display = 'flex';

    } catch (error) {
        console.log('Error submitting personality quiz:', error);

        alert('Unable to calculate your results. Please try again.');
    }
}




function createPersonalityChart(scores) {
    const ctx = document.getElementById('personalityChart');

    if (personalityChart) {
        personalityChart.destroy();
    }

    personalityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [
                'Introversion (I)',
                'Extroversion (E)',
                'Intuition (N)',
                'Sensing (S)',
                'Thinking (T)',
                'Feeling (F)',
                'Judging (J)',
                'Perceiving (P)'
            ],
            datasets: [{
                label: 'Your Personality Scores',
                data: [
                    scores.I,
                    scores.E,
                    scores.N,
                    scores.S,
                    scores.T,
                    scores.F,
                    scores.J,
                    scores.P
                ],
                backgroundColor: '#9370DB'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10
                }
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {

    if (document.getElementById('student-profile-list')) {
        getStudentProfiles();
    }

    if (document.getElementById('student-profile-form')) {
        createStudentProfile();
    }

    if (document.getElementById('personality-questions')) {
        initializePersonalityQuiz();
        getPersonalityTypes();
    }

});