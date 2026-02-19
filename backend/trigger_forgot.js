const axios = require('axios');

axios.post('http://localhost:5000/api/forgot-password', {
    email: 'dhanuztk03@gmail.com'
})
    .then(response => {
        console.log('Success:', response.data);
    })
    .catch(error => {
        console.error('Error:', error.response ? error.response.data : error.message);
    });
