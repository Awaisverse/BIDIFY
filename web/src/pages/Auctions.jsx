import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import searchService from '../services/searchService';
import AuctionCard from '../components/AuctionCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchBar from '../components/SearchBar';
import AuctionFilters from '../components/AuctionFilters';

const Auctions = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({});

  useEffect(() => {
    loadAuctions();
  }, [keyword, filters]);

  const loadAuctions = async () => {
    setLoading(true);
    const result = await searchService.searchAuctions(keyword, filters);
    if (result.success) {
      setAuctions(result.data);
    }
    setLoading(false);
  };

  const handleSearch = (searchKeyword) => {
    setKeyword(searchKeyword);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Active Auctions</h2>
        {isAuthenticated && (
          <Link
            to="/auctions/create"
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#1976d2',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
            }}
          >
            Create Auction
          </Link>
        )}
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <SearchBar onSearch={handleSearch} />
      </div>

      <AuctionFilters onFilterChange={handleFilterChange} currentFilters={filters} />

      {loading ? (
        <LoadingSpinner />
      ) : auctions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
          {keyword ? `No auctions found for "${keyword}"` : 'No active auctions at the moment.'}
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '1rem', color: '#666' }}>
            Found {auctions.length} {auctions.length === 1 ? 'auction' : 'auctions'}
            {keyword && ` for "${keyword}"`}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {auctions.map((auction) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Auctions;

