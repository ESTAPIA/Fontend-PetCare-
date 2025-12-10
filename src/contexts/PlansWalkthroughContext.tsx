import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WALKTHROUGH_KEY = '@walkthrough_plans_completed';

interface PlansWalkthroughContextType {
  shouldAskForTutorial: boolean;
  tutorialActive: boolean;
  startTutorial: () => void;
  skipTutorial: () => void;
  checkTutorialStatus: () => Promise<void>;
}

const PlansWalkthroughContext = createContext<PlansWalkthroughContextType | undefined>(undefined);

export const PlansWalkthroughProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shouldAskForTutorial, setShouldAskForTutorial] = useState(false);
  const [tutorialActive, setTutorialActive] = useState(false);

  const checkTutorialStatus = async () => {
    try {
      const completed = await AsyncStorage.getItem(WALKTHROUGH_KEY);
      if (completed !== 'true') {
        setShouldAskForTutorial(true);
      } else {
        setShouldAskForTutorial(false);
      }
    } catch (error) {
      console.error('Error checking tutorial:', error);
    }
  };

  const startTutorial = () => {
    setTutorialActive(true);
    setShouldAskForTutorial(false);
  };

  const skipTutorial = async () => {
    try {
      await AsyncStorage.setItem(WALKTHROUGH_KEY, 'true');
      setShouldAskForTutorial(false);
      setTutorialActive(false);
    } catch (error) {
      console.error('Error skipping tutorial:', error);
    }
  };

  return (
    <PlansWalkthroughContext.Provider
      value={{
        shouldAskForTutorial,
        tutorialActive,
        startTutorial,
        skipTutorial,
        checkTutorialStatus,
      }}
    >
      {children}
    </PlansWalkthroughContext.Provider>
  );
};

export const usePlansWalkthrough = () => {
  const context = useContext(PlansWalkthroughContext);
  if (!context) {
    throw new Error('usePlansWalkthrough must be used within PlansWalkthroughProvider');
  }
  return context;
};
