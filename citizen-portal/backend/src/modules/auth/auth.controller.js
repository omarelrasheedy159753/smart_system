import * as authService from './auth.service.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 24 * 60 * 60 * 1000,
};

export async function register(req, res, next) {
  try {
    const { full_name, email, password, unit_number } = req.body;
    const { citizen, token } = await authService.registerCitizen({ full_name, email, password, unit_number });

    res.cookie('token', token, COOKIE_OPTIONS);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      citizen,
      token,
    });
  } catch (err) {
    next(err); // pass to error handler
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { citizen, token } = await authService.loginCitizen({ email, password });

    res.cookie('token', token, COOKIE_OPTIONS);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      citizen,
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const citizen = await authService.getCurrentCitizen(req.user.id);

    res.status(200).json({
      success: true,
      citizen,
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
}
