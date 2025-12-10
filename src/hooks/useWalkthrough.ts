import { useEffect, useState } from 'react';
import { usePlansWalkthrough } from '../contexts/PlansWalkthroughContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WALKTHROUGH_KEY = '@walkthrough_plans_completed';

export const useWalkthrough = () => {
  const [shouldShowWalkthrough, setShouldShowWalkthrough] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const walkthroughContext = usePlansWalkthrough();

  useEffect(() => {
    checkIfShouldShow();
  }, []);

  const checkIfShouldShow = async () => {
    try {
      const completed = await AsyncStorage.getItem(WALKTHROUGH_KEY);
      setShouldShowWalkthrough(completed !== 'true');
    } catch (error) {
      console.error('Error checking walkthrough:', error);
      setShouldShowWalkthrough(false);
    } finally {
      setIsChecking(false);
    }
  };

  const triggerWalkthrough = () => {
    if (shouldShowWalkthrough && !isChecking) {
      walkthroughContext.startTutorial();
    }
  };

  return {
    shouldShowWalkthrough,
    isChecking,
    triggerWalkthrough,
    ...walkthroughContext,
  };
};
