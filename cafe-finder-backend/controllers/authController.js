// cafe-finder-backend/controllers/authController.js
const User = require('../models/User'); 

// 1. SIGNUP CONTROLLER
exports.signup = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: 'This email address is already registered.' 
            });
        }

        // 2. Create and save the new user record
        const newUser = new User({
            name,
            email,
            password 
        });

        await newUser.save();

        // 3. Send back a clean success response to the mobile app
        return res.status(201).json({
            success: true,
            message: 'User registered successfully!'
        });

    } catch (error) {
        console.error("Detailed Signup Error Log:", error);
        
        // Pass the error to Express handling middleware safely if next exists
        if (typeof next === 'function') {
            return next(error);
        }
        
        return res.status(500).json({ 
            success: false, 
            message: 'Server Sign Up Error', 
            error: error.message 
        });
    }
};

// 2. LOGIN CONTROLLER
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // 1. Validation: Check if input fields are empty
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both email and password.'
            });
        }

        // 2. Check if the user exists in the database
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'No account found with this email. Please sign up first.'
            });
        }

        // 3. Verify password match using the helper method inside user.js
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password. Please try again.'
            });
        }

        // 4. Success! Login credentials match perfectly
        return res.status(200).json({
            success: true,
            message: 'Login successful!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Detailed Login Error Log:", error);
        
        if (typeof next === 'function') {
            return next(error);
        }
        
        return res.status(500).json({
            success: false,
            message: 'Server Login Error',
            error: error.message
        });
    }
};

// 3. FORGOT PASSWORD CONTROLLER (ADDED FOR OTP GENERATION)
exports.forgotPassword = async (req, res, next) => {
    try {
        const { phone } = req.body;

        if (!phone) {
            return res.status(400).json({ success: false, message: 'Please enter your phone number.' });
        }

        // Check if user exists with this phone number
        const user = await User.findOne({ phone: phone.trim() });
        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found matching this phone number.' });
        }

        // Create a temporary 6-digit string code
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Bind data with a 15-minute expiration timestamp
        user.resetPasswordOtp = otp;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; 
        await user.save();

        // Print securely to terminal console window for local testing
        console.log(`\n============================================`);
        console.log(`🔒 PASSWORD RESET OTP FOR ${phone}: [ ${otp} ]`);
        console.log(`============================================\n`);

        return res.status(200).json({
            success: true,
            message: 'Verification token generated successfully. View your backend terminal logs.'
        });

    } catch (error) {
        console.error("Forgot Password Controller Error:", error);
        if (typeof next === 'function') return next(error);
        return res.status(500).json({ success: false, message: 'Server recovery route error.' });
    }
};

// 4. RESET PASSWORD CONTROLLER (ADDED TO UPDATE ACCORDINGLY)
exports.resetPassword = async (req, res, next) => {
    try {
        const { phone, otp, newPassword } = req.body;

        if (!phone || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: 'Missing parameters in recovery submission.' });
        }

        // Ensure the token matches and hasn't expired yet
        const user = await User.findOne({
            phone: phone.trim(),
            resetPasswordOtp: otp.trim(),
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired verification code.' });
        }

        // Assign new password (the pre-save model hook will auto-encrypt it)
        user.password = newPassword;
        
        // Remove tracking token values from the document field
        user.resetPasswordOtp = undefined;
        user.resetPasswordExpires = undefined;
        
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully! You can now log in.'
        });

    } catch (error) {
        console.error("Reset Password Controller Error:", error);
        if (typeof next === 'function') return next(error);
        return res.status(500).json({ success: false, message: 'Server reset execution error.' });
    }
};