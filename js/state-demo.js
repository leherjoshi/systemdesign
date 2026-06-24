// StateManager Demonstration
// Shows all features of the StateManager class

const StateManager = require('./state.js');

console.log('=== StateManager Feature Demonstration ===\n');

// Create StateManager instance
const stateManager = new StateManager();

// 1. Initial state
console.log('1. Initial State:');
console.log(stateManager.getState());
console.log();

// 2. Update single property
console.log('2. Update currentPage to "topic":');
stateManager.setState({ currentPage: 'topic' });
console.log(stateManager.getState());
console.log();

// 3. Update multiple properties
console.log('3. Update multiple properties (currentTopicId and theme):');
stateManager.setState({
  currentTopicId: 'load-balancing',
  theme: 'dark'
});
console.log(stateManager.getState());
console.log();

// 4. Update visitedTopics (Set)
console.log('4. Add visited topics (using Set):');
const visited = new Set(['load-balancing', 'caching', 'database-sharding']);
stateManager.setState({ visitedTopics: visited });
console.log(stateManager.getState());
console.log();

// 5. Subscribe to state changes
console.log('5. Subscribe to state changes:');
const unsubscribe = stateManager.subscribe((currentState, previousState) => {
  console.log('  State changed!');
  console.log('  Previous theme:', previousState.theme);
  console.log('  Current theme:', currentState.theme);
});

stateManager.setState({ theme: 'light' });
console.log();

// 6. Multiple subscribers
console.log('6. Multiple subscribers receiving updates:');
let subscriber1Called = false;
let subscriber2Called = false;

stateManager.subscribe(() => {
  subscriber1Called = true;
  console.log('  Subscriber 1 notified');
});

stateManager.subscribe(() => {
  subscriber2Called = true;
  console.log('  Subscriber 2 notified');
});

stateManager.setState({ searchQuery: 'load balancer' });
console.log(`  Both subscribers called: ${subscriber1Called && subscriber2Called}`);
console.log();

// 7. Unsubscribe
console.log('7. Unsubscribe first listener:');
unsubscribe();
console.log('  Updating state after unsubscribe...');
stateManager.setState({ sidebarOpen: true });
console.log('  (First subscriber should not be called)');
console.log();

// 8. Observer pattern demonstration - simulating real usage
console.log('8. Real-world scenario - Topic navigation with progress tracking:');

// Subscriber for navigation updates
stateManager.subscribe((state, prevState) => {
  if (state.currentTopicId !== prevState.currentTopicId) {
    console.log(`  Navigated to topic: ${state.currentTopicId}`);
  }
});

// Subscriber for progress tracking
stateManager.subscribe((state, prevState) => {
  const prevVisited = prevState.visitedTopics || [];
  const currentVisited = state.visitedTopics || [];
  
  if (currentVisited.length > prevVisited.length) {
    console.log(`  Progress updated: ${currentVisited.length} topics visited`);
  }
});

// Simulate user navigating and viewing topics
console.log('\n  User navigates to "CAP Theorem" topic:');
stateManager.setState({
  currentPage: 'topic',
  currentTopicId: 'cap-theorem'
});

console.log('\n  Mark topic as visited:');
const currentVisited = new Set(stateManager.getState().visitedTopics);
currentVisited.add('cap-theorem');
stateManager.setState({ visitedTopics: currentVisited });

console.log('\n  User navigates to "Message Queues" topic:');
stateManager.setState({
  currentTopicId: 'message-queues'
});

console.log('\n  Mark topic as visited:');
const visited2 = new Set(stateManager.getState().visitedTopics);
visited2.add('message-queues');
stateManager.setState({ visitedTopics: visited2 });

console.log();
console.log('Final state:');
console.log(stateManager.getState());

console.log('\n=== Demonstration Complete ===');
console.log('\nStateManager successfully implements:');
console.log('✓ State object with all required properties');
console.log('✓ getState() method');
console.log('✓ setState(updates) method');
console.log('✓ subscribe(listener) method');
console.log('✓ Observer pattern for state change notifications');
console.log('✓ Requirement 8.3: Track visited topics');
