import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { describe, it, expect } from 'vitest';

describe('BottomNav', () => {
  it('renders all 5 navigation items', () => {
    render(<MemoryRouter><BottomNav /></MemoryRouter>);
    expect(screen.getByText('হোম')).toBeTruthy();
    expect(screen.getByText('শিক্ষা')).toBeTruthy();
    expect(screen.getByText('অধিকার')).toBeTruthy();
    expect(screen.getByText('বন্ধন')).toBeTruthy();
    expect(screen.getByText('সুরক্ষা')).toBeTruthy();
  });
});
