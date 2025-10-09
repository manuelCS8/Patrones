import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';  


// Mock simple de axios
jest.mock('axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: [] })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
  put: jest.fn(() => Promise.resolve({ data: {} }))
}));

// Mock de alert
beforeAll(() => {
  window.alert = jest.fn();
});

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText('Sistema de Inscripciones y Pagos')).toBeInTheDocument();
  });

  test('shows loading initially', () => {
    render(<App />);
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
  });

  test('has all navigation buttons', () => {
    render(<App />);
    expect(screen.getByText('📊 Dashboard')).toBeInTheDocument();
    expect(screen.getByText('👥 Usuarios')).toBeInTheDocument();
    expect(screen.getByText('💰 Pagos')).toBeInTheDocument();
  });

  test('can switch to usuarios tab', async () => {
    render(<App />);
    
    fireEvent.click(screen.getByText('👥 Usuarios'));
    
    await waitFor(() => {
      expect(screen.getByText('Registrar Nuevo Usuario')).toBeInTheDocument();
    });
  });

  test('can switch to pagos tab', async () => {
    render(<App />);
    
    fireEvent.click(screen.getByText('💰 Pagos'));
    
    await waitFor(() => {
      expect(screen.getByText('Registrar Nuevo Pago')).toBeInTheDocument();
    });
  });
});