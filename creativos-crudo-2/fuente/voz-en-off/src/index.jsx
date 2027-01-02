import React from 'react';import {registerRoot,Composition} from 'remotion';import {Todo} from './todo.jsx';
registerRoot(()=><Composition id="voz" component={Todo} durationInFrames={983} fps={24} width={1080} height={1920}/>);
