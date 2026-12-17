/**
 * ✨ built by nich
 * 🌐 GitHub: github.com/nirholas
 * 💫 Keep shining, keep coding 🌞
 */

import { useParams } from 'react-router-dom';
import InteractiveTutorial from '@/components/Tutorial/InteractiveTutorial';
import { tutorials } from '@/data/tutorials';

export default function TutorialPage() {
  const { tutorialId } = useParams<{ tutorialId: string }>();
  const tutorial = tutorials.find(t => t.id === tutorialId) || tutorials[0];
  const isFallback = !tutorialId || tutorial.id !== tutorialId;

  return (
    <div className="min-h-screen bg-s-bg">
      {isFallback && (
        <div className="container pt-6">
          <div className="mb-4 rounded-lg border border-s-warn/30 bg-s-warn/10 text-s-warn px-4 py-3 text-sm">
            Requested tutorial was not found; showing the first available tutorial instead.
          </div>
        </div>
      )}
      <InteractiveTutorial 
        tutorial={tutorial}
        onComplete={() => {
          alert('🎉 Congratulations! You completed the tutorial!');
        }}
      />
    </div>
  );
}
