import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { SaathiLogo } from '../components/brand/SaathiLogo';

describe('Saathi Brand Components', () => {
  it('renders SaathiLogo wordmark', () => {
    render(<SaathiLogo />);
    expect(screen.getByText(/SAATHI/i)).toBeInTheDocument();
    expect(screen.getByText(/AI HUB/i)).toBeInTheDocument();
  });

  it('shows SaathiAIProcessing message when loading', () => {
    render(
      <SaathiAIProcessing
        isLoading={true}
        variant="inline"
        message="Saathi is analyzing your symptoms..."
      />
    );
    expect(screen.getByText('Saathi is analyzing your symptoms...')).toBeInTheDocument();
  });

  it('hides SaathiAIProcessing when not loading', () => {
    render(
      <SaathiAIProcessing
        isLoading={false}
        variant="inline"
        message="Saathi is analyzing your symptoms..."
      />
    );
    expect(screen.queryByText('Saathi is analyzing your symptoms...')).not.toBeInTheDocument();
  });
});
