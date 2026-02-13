import api from './api';
import Cookies from 'js-cookie';

export const login = async (email, password) => {
    try {
        const response = await api.post('/auth/login', { email, password });

        if (response.data.token) {
            Cookies.set('token', response.data.token, { expires: 1 });
            return response.data;
        }

        throw new Error('Login failed');
    } catch (error) {
        throw new Error(error.response?.data?.error || 'Login failed');
    }
};

export const register = async (formData) => {
    try {
        const response = await api.post('/auth/register', formData);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.error || 'Registration failed');
    }
};

export const verifyToken = async () => {
    try {
        const token = Cookies.get('token');
        if (!token) return null;

        const response = await api.get('/auth/verify');
        return response.data.user;
    } catch (error) {
        Cookies.remove('token');
        return null;
    }
};

export const logout = () => {
    Cookies.remove('token');
};

export const getToken = () => {
    return Cookies.get('token');
};