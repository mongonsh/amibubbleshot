import { Devvit, useState } from '@devvit/public-api';

Devvit.configure({
    redditAPI: true,
    redis: true,
});

Devvit.addMenuItem({
    label: 'Bubble Shot',
    location: 'subreddit',
    onPress: async (_event, context) => {
        const { ui, reddit } = context;
        const subreddit = await reddit.getCurrentSubreddit();
        await reddit.submitPost({
            title: 'Bubble Shot Game',
            subredditName: subreddit.name,
            // The post will render based on our CustomPostType
            preview: (
                <vstack height="100%" width="100%" alignment="center middle" backgroundColor="#1B2735">
                    <text size="xlarge" weight="bold" color="white">Bubble Shot: Dark Galaxy</text>
                    <text size="medium" color="white">Click to play!</text>
                </vstack>
            ),
        });
        ui.showToast({ text: 'Game Post Created!' });
    },
});

Devvit.addCustomPostType({
    name: 'Bubble Shot',
    height: 'tall',
    render: (context) => {
        const [score, setScore] = useState(0);

        const handleMessage = async (msg: any) => {
            // Handle messages from the webview
            if (msg.type === 'GAME_OVER') {
                const finalScore = msg.score;
                setScore(finalScore);

                if (context.redis) {
                    // Save score asynchronously? No await in handler unless it's an effect or specific callback?
                    // Devvit state handlers can be async.
                    await context.redis.zAdd('highscores', { member: context.userId ?? 'anon', score: finalScore });
                }
                context.ui.showToast({ text: `Game Over! Score: ${finalScore}` });
            }
        };

        return (
            <vstack height="100%" width="100%" alignment="center middle" backgroundColor="#1B2735">
                <webview
                    id="gameView"
                    url="index.html"
                    width="100%"
                    height="100%"
                    onMessage={handleMessage}
                    grow
                />
            </vstack>
        );
    },
});

export default Devvit;
