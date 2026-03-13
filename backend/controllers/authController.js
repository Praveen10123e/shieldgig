const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const axios = require('axios');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

// @desc    Google Login / Registration
// @route   POST /api/auth/google-login
// @access  Public
const googleLogin = async (req, res) => {
    const { token } = req.body;

    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const { name, email, picture, sub } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (user) {
            // If user exists but doesn't have a googleId (signed up via email/password), link it
            if (!user.googleId) {
                user.googleId = sub;
                user.profilePicture = user.profilePicture || picture;
                await user.save();
            }
        } else {
            // Create new user initially
            user = await User.create({
                googleId: sub,
                displayName: name,
                email,
                profilePicture: picture,
            });
        }

        const jwtToken = generateToken(user._id);

        res.status(200).json({
            token: jwtToken,
            user: {
                _id: user._id,
                displayName: user.displayName,
                email: user.email,
                profilePicture: user.profilePicture,
                role: user.role,
                isProfileComplete: !!user.deliveryPlatform // simple check
            }
        });

    } catch (error) {
        console.error('Google Auth Error:', error);
        res.status(500).json({ message: 'Google Login Failed', error: error.message });
    }
};

// @desc    Update User Profile (Onboarding)
// @route   POST /api/auth/update-profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.deliveryPlatform = req.body.deliveryPlatform || user.deliveryPlatform;
            user.city = req.body.city || user.city;
            user.averageDailyIncome = req.body.averageDailyIncome || user.averageDailyIncome;
            user.vehicleType = req.body.vehicleType || user.vehicleType;

            if (req.body.longitude && req.body.latitude) {
                user.location = {
                    type: 'Point',
                    coordinates: [req.body.longitude, req.body.latitude]
                };
            }

            // Calculate AI Risk Score if city and platform are provided
            if (user.city && user.deliveryPlatform) {
                try {
                    const aiResponse = await axios.post(`${process.env.AI_ENGINE_URL}/predict-risk`, {
                        city: user.city,
                        latitude: user.location.coordinates[1],
                        longitude: user.location.coordinates[0],
                        platform: user.deliveryPlatform
                    });

                    user.riskScore = aiResponse.data.risk_score;
                    user.riskCategory = aiResponse.data.risk_category;
                    user.recommendedPremium = aiResponse.data.recommended_premium;
                } catch (error) {
                    console.error('Error fetching risk score from AI Engine:', error.message);
                    // Use a fallback to ensure registration completes
                    user.riskScore = 50;
                    user.riskCategory = 'Medium Risk';
                    user.recommendedPremium = 40;
                }
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                displayName: updatedUser.displayName,
                email: updatedUser.email,
                isProfileComplete: true,
                riskScore: updatedUser.riskScore,
                riskCategory: updatedUser.riskCategory,
                recommendedPremium: updatedUser.recommendedPremium,
                city: updatedUser.city,
                deliveryPlatform: updatedUser.deliveryPlatform
            });

        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-googleId');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            displayName: name,
            email,
            password
        });

        if (user) {
            res.status(201).json({
                token: generateToken(user._id),
                user: {
                    _id: user._id,
                    displayName: user.displayName,
                    email: user.email,
                    role: user.role,
                    isProfileComplete: !!user.deliveryPlatform
                }
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {
            res.json({
                token: generateToken(user._id),
                user: {
                    _id: user._id,
                    displayName: user.displayName,
                    email: user.email,
                    profilePicture: user.profilePicture,
                    role: user.role,
                    isProfileComplete: !!user.deliveryPlatform
                }
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { googleLogin, updateProfile, getProfile, register, login };
