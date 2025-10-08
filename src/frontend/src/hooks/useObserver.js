import { useState, useCallback } from 'react';

export const useObserver = () => {
  const [subscribers, setSubscribers] = useState([]);

  const subscribe = useCallback((fn) => {
    setSubscribers((prev) => [...prev, fn]);
  }, []);

  const notify = useCallback((data) => {
    subscribers.forEach((fn) => fn(data));
  }, [subscribers]);

  return { subscribe, notify };
};
