import React, { useState } from 'react';
import { Search } from 'lucide-react';
import './SearchBar.css';

const SearchBar = ({ placeholder = "Search...", onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (onSearch) onSearch(val);
  };

  return (
    <form className="search-container" onSubmit={handleSubmit}>
      <Search className="search-icon" size={20} />
      <input 
        type="text" 
        className="search-input" 
        placeholder={placeholder}
        value={query}
        onChange={handleChange}
      />
    </form>
  );
};

export default SearchBar;
