/**
 * @vitest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import apiClient from '../api/Client';
import { vi, describe, test, expect, beforeEach } from 'vitest';

// 1. FORCE MOCK LOCALSTORAGE
// This replaces the global localStorage with a functional mock 
// regardless of what the environment provides.
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: vi.fn((key) => store[key] || null),
    setItem: vi.fn((key, value) => { store[key] = value.toString(); }),
    removeItem: vi.fn((key) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true
});

// 2. Mock API Client
vi.mock('../api/Client', () => ({
  default: {
    post: vi.fn(),
  },
}));

// 3. Mock JWT Decode
vi.mock('jwt-decode', () => ({
  jwtDecode: () => ({ 
    userId: '123', 
    roles: ['DATA_STEWARD'], 
    sub: 'test-user' 
  }),
}));

const renderLoginPage = () => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('LoginPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear(); // Now guaranteed to be a function
  });

  test('successful login redirects Data Steward to /dashboard', async () => {
    apiClient.post.mockResolvedValue({
      data: {
        token: 'mock-jwt-token',
        username: 'John Doe',
        roles: ['DATA_STEWARD'],
      },
    });

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText(/name@company.com/i), { 
      target: { value: 'steward@test.com' } 
    });
    fireEvent.change(screen.getByPlaceholderText(/••••••••/i), { 
      target: { value: 'password123' } 
    });
    
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByText(/authenticating.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Dashboard Page/i)).toBeInTheDocument();
    });

    // Check if setItem was called on our mock
    expect(window.localStorage.setItem).toHaveBeenCalledWith('user', expect.any(String));
  });

  test('displays error message on login failure', async () => {
    apiClient.post.mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText(/name@company.com/i), { target: { value: 'wrong@test.com' } });
    fireEvent.change(screen.getByPlaceholderText(/••••••••/i), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });
  });
});