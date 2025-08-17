const express = require('express');
const cloudinary = require('cloudinary').v2;
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

// Configure Cloudinary using environment variables
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET
});

// API endpoint to fetch all stories (audio + image)
app.get('/api/stories', async (req, res) => {
    try {
        // Fetch audio files
        const audioResult = await cloudinary.api.resources({
            type: 'upload',
            prefix: 'suman-stories/', // Cloudinary folder for audios
            resource_type: 'video',   // MP3s are treated as video
            max_results: 100
        });

        // Fetch image files
        const imageResult = await cloudinary.api.resources({
            type: 'upload',
            prefix: 'suman-stories/', // Cloudinary folder for images
            resource_type: 'image',
            max_results: 100
        });

        // Map audio files to include matching images
        const stories = audioResult.resources.map(audio => {
            // Try to find image with the same base name
            const audioName = audio.public_id.split('/').pop();
            const matchingImage = imageResult.resources.find(img => img.public_id.includes(audioName));
            return {
                title: audioName.replace(/_/g, ' '),
                audio_url: audio.secure_url,
                image_url: matchingImage ? matchingImage.secure_url : null
            };
        });

        res.json(stories);

    } catch (err) {
        console.error(err);
        res.status(500).send({ error: 'Failed to fetch stories' });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`SumanStories backend running on port ${PORT}`));
