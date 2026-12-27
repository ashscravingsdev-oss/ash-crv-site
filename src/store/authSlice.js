import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import { fetchCart, setCart } from './cartSlice';
import { apiRequest } from '@/lib/apiRequest';

// Signup user
export const signup = createAsyncThunk(
    'auth/signup',
    async (userData, { rejectWithValue, dispatch }) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: userData.username,
                    phone: userData.phone,
                    email: userData.email,
                    password: userData.password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data);
            }

            if (data.accessToken) {
                Cookies.set('accessToken', data.accessToken, { expires: 7 });

                const user = {
                    id: data.id,
                    email: data.email,
                    username: data.username,
                    phone: data.phone,
                    roles: data.roles,
                    is_verified: data.is_verified
                };

                Cookies.set('user', JSON.stringify(user), { expires: 7 });

                // ── Merge guest cart (same logic as signin) ──
                const sessionId = Cookies.get('session_id');
                if (sessionId) {
                    try {
                        const mergeResponse = await fetch(
                            `${process.env.NEXT_PUBLIC_BACKEND_URL}/cart/merge`,
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${data.accessToken}`
                                },
                                body: JSON.stringify({ session_id: sessionId })
                            }
                        );

                        if (mergeResponse.ok) {
                            const mergedCart = await mergeResponse.json();
                            dispatch(setCart(mergedCart));
                        }
                    } catch (mergeError) {
                        console.error('Error merging cart:', mergeError);
                    }
                }

                // Fetch the fresh (now merged) cart
                await dispatch(fetchCart());
            }

            return data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const signin = createAsyncThunk(
    'auth/signin',
    async (credentials, { rejectWithValue, dispatch }) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/signin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: credentials.email,
                    password: credentials.password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data);
            }

            // Store token and user in cookies
            if (data.accessToken) {
                Cookies.set('accessToken', data.accessToken, { expires: 7 });

                const user = {
                    id: data.id,
                    email: data.email,
                    username: data.username,
                    phone: data.phone,
                    roles: data.roles,
                    is_verified: data.is_verified
                };

                Cookies.set('user', JSON.stringify(user), { expires: 7 });

                // Get session_id before potentially removing it
                const sessionId = Cookies.get('session_id');

                // Call backend to merge carts
                if (sessionId) {
                    try {
                        const mergeResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/cart/merge`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${data.accessToken}`
                            },
                            body: JSON.stringify({ session_id: sessionId })
                        });

                        if (mergeResponse.ok) {
                            const mergedCart = await mergeResponse.json();
                            // Update cart in Redux with merged cart
                            dispatch(setCart(mergedCart));

                        }
                    } catch (mergeError) {
                        console.error('Error merging cart:', mergeError);
                    }
                }

                // Fetch fresh cart after merge
                await dispatch(fetchCart());
            }

            return data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
// Logout user
export const logout = createAsyncThunk(
    'auth/logout',
    async (_, { rejectWithValue }) => {
        try {
            // Clear cookies
            Cookies.remove('accessToken');
            Cookies.remove('user');

            return { success: true };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const checkAuthState = createAsyncThunk(
    'auth/checkAuthState',
    async (_, { rejectWithValue }) => {
        try {
            const token = Cookies.get('accessToken');
            const userStr = Cookies.get('user');

            if (token && userStr) {
                const user = JSON.parse(userStr);
                return { user, accessToken: token };
            }

            return null;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const sendOtp = createAsyncThunk(
    'auth/sendOtp',
    async (email, { rejectWithValue }) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/send-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data);
            }

            return data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const verifyOtp = createAsyncThunk(
    'auth/verifyOtp',
    async ({ email, otp }, { rejectWithValue }) => {
        try {
            const endpoint = '/auth/verify-otp';
            const data = await apiRequest(endpoint, {
                method: 'POST',
                body: JSON.stringify({ email, otp }),
            });

            // Update verification status in cookie
            const userCookie = Cookies.get('user');
            if (userCookie) {
                const user = JSON.parse(userCookie);
                user.is_verified = true;
                Cookies.set('user', JSON.stringify(user), { expires: 7 });
            }

            return data;
        } catch (error) {
            return rejectWithValue(error.message || error);
        }
    }
);

export const resetPasswordWithOtp = createAsyncThunk(
    'auth/resetPasswordWithOtp',
    async ({ email, otp, newPassword }, { rejectWithValue }) => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, otp, newPassword }),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data);
            }

            return data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

// Update user profile
export const updateUserProfile = createAsyncThunk(
    'auth/updateUserProfile',
    async (userData, { rejectWithValue }) => {
        try {
            const endpoint = '/users/profile';
            const data = await apiRequest(endpoint, {
                method: 'PUT',
                body: JSON.stringify(userData),
            });

            // Merge updated data into the cookie
            const userCookie = Cookies.get('user');
            const currentUser = userCookie ? JSON.parse(userCookie) : {};
            const updatedUser = {
                ...currentUser,
                id: data.id || currentUser.id,
                email: data.email || currentUser.email,
                username: data.username || currentUser.username,
                phone: data.phone || currentUser.phone,
                roles: data.roles || currentUser.roles,
                is_verified: data.is_verified !== undefined ? data.is_verified : currentUser.is_verified,
            };
            Cookies.set('user', JSON.stringify(updatedUser), { expires: 7 });

            return data;
        } catch (error) {
            return rejectWithValue(error.message || error);
        }
    }
);

// Update user password
export const updateUserPassword = createAsyncThunk(
    'auth/updateUserPassword',
    async ({ oldPassword, newPassword }, { rejectWithValue }) => {
        try {
            const endpoint = '/users/password';
            return await apiRequest(endpoint, {
                method: 'PUT',
                body: JSON.stringify({ oldPassword, newPassword }),
            });
        } catch (error) {
            return rejectWithValue(error.message || error);
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        // User info
        user: null,
        accessToken: null,

        // Loading states
        signupLoading: false,
        signinLoading: false,
        logoutLoading: false,
        checkingAuth: true, // Start as true while checking initial auth state

        // Error states
        signupError: null,
        signinError: null,
        logoutError: null,

        // Success states
        signupSuccess: false,
        signinSuccess: false,
        isAuthenticated: false,
    },
    reducers: {
        resetAuthState: (state) => {
            state.signupLoading = false;
            state.signinLoading = false;
            state.logoutLoading = false;
            state.signupError = null;
            state.signinError = null;
            state.logoutError = null;
            state.signupSuccess = false;
            state.signinSuccess = false;
        },
        clearAuthErrors: (state) => {
            state.signupError = null;
            state.signinError = null;
            state.logoutError = null;
        },
        resetSignupState: (state) => {
            state.signupLoading = false;
            state.signupError = null;
            state.signupSuccess = false;
        },
        resetSigninState: (state) => {
            state.signinLoading = false;
            state.signinError = null;
            state.signinSuccess = false;
        },
        // Manual logout (without API call)
        manualLogout: (state) => {
            state.user = null;
            state.accessToken = null;
            state.isAuthenticated = false;
            state.signupSuccess = false;
            state.signinSuccess = false;
            Cookies.remove('accessToken');
            Cookies.remove('user');
        },
    },
    extraReducers: (builder) => {
        builder
            // Signup cases
            .addCase(signup.pending, (state) => {
                state.signupLoading = true;
                state.signupError = null;
                state.signupSuccess = false;
            })
            .addCase(signup.fulfilled, (state, action) => {
                state.signupLoading = false;
                state.signupSuccess = true;
            })
            .addCase(signup.rejected, (state, action) => {
                state.signupLoading = false;
                state.signupError = action.payload || action.error.message;
                state.signupSuccess = false;
            })

            // Signin cases
            .addCase(signin.pending, (state) => {
                state.signinLoading = true;
                state.signinError = null;
                state.signinSuccess = false;
            })
            .addCase(signin.fulfilled, (state, action) => {
                state.signinLoading = false;
                state.signinSuccess = true;
                state.isAuthenticated = true;
                state.user = action.payload.user || action.payload;
                state.accessToken = action.payload.accessToken;
            })
            .addCase(signin.rejected, (state, action) => {
                state.signinLoading = false;
                state.signinError = action.payload || action.error.message;
                state.signinSuccess = false;
                state.isAuthenticated = false;
                state.user = null;
                state.accessToken = null;
            })

            // Logout cases
            .addCase(logout.pending, (state) => {
                state.logoutLoading = true;
                state.logoutError = null;
            })
            .addCase(logout.fulfilled, (state) => {
                state.logoutLoading = false;
                state.user = null;
                state.accessToken = null;
                state.isAuthenticated = false;
                state.signupSuccess = false;
                state.signinSuccess = false;
            })
            .addCase(logout.rejected, (state, action) => {
                state.logoutLoading = false;
                state.logoutError = action.payload || action.error.message;
                state.user = null;
                state.accessToken = null;
                state.isAuthenticated = false;
            })
            ;
    },
});

export const {
    resetAuthState,
    clearAuthErrors,
    resetSignupState,
    resetSigninState,
    manualLogout
} = authSlice.actions;

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAccessToken = (state) => state.auth.accessToken;
export const selectAuthLoading = (state) => ({
    signup: state.auth.signupLoading,
    signin: state.auth.signinLoading,
    logout: state.auth.logoutLoading,
    checking: state.auth.checkingAuth
});
export const selectAuthErrors = (state) => ({
    signup: state.auth.signupError,
    signin: state.auth.signinError,
    logout: state.auth.logoutError
});

export default authSlice.reducer;