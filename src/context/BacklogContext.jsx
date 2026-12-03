import { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from './AuthContext';

const BacklogContext = createContext(null);
const STORAGE_KEY = 'backlogbuddy-backlogs';

// Loads the saved backlogs, stored as { username: [entries] }
function loadBacklogs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    // Keep only users whose saved value is an array
    return Object.fromEntries(
      Object.entries(parsed).filter(([, list]) => Array.isArray(list))
    );
  } catch {
    return {};
  }
}

// Reads a user's list using hasOwn so odd usernames like "__proto__"
// can never reach into Object.prototype
function getEntriesFor(backlogs, username) {
  return Object.hasOwn(backlogs, username) ? backlogs[username] : [];
}

export function BacklogProvider({ children }) {
  const { user } = useAuth();
  const [backlogs, setBacklogs] = useState(loadBacklogs);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(backlogs));
    } catch {
      console.error('Could not save backlog');
    }
  }, [backlogs]);

  const username = user?.username;

  // The logged-in user's own list (empty when logged out)
  const entries = username ? getEntriesFor(backlogs, username) : [];

  // Applies a change to the current user's list only, without mutating state
  const updateUserEntries = (updater) => {
    if (!username) {
      return;
    }

    setBacklogs(prev => ({
      ...prev,
      [username]: updater(getEntriesFor(prev, username))
    }));
  };

  const addToBacklog = (game) => {
    updateUserEntries(current => {
      if (current.some(entry => entry.id === game.id)) {
        return current;
      }

      return [
        ...current,
        {
          id: game.id,
          name: game.name,
          background_image: game.background_image,
          released: game.released,
          status: 'Backlog'
        }
      ];
    });
  };

  const removeFromBacklog = (id) => {
    updateUserEntries(current => current.filter(entry => entry.id !== id));
  };

  const updateStatus = (id, status) => {
    updateUserEntries(current =>
      current.map(entry => (entry.id === id ? { ...entry, status } : entry))
    );
  };

  const isInBacklog = (id) => {
    return entries.some(entry => entry.id === id);
  };

  return (
    <BacklogContext.Provider
      value={{
        entries,
        allBacklogs: backlogs,
        addToBacklog,
        removeFromBacklog,
        updateStatus,
        isInBacklog
      }}
    >
      {children}
    </BacklogContext.Provider>
  );
}

BacklogProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useBacklog() {
  const context = useContext(BacklogContext);
  if (!context) {
    throw new Error('useBacklog must be used within BacklogProvider');
  }
  return context;
}