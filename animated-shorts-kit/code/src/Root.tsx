// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  {/* brand art / thumbnails: render stills with inputProps.pose (frame = lighting/house state) */}
  <Composition id="BrandSquare" component={Video} durationInFrames={TOTAL} fps={30} width={1000} height={1000} />
  <Composition id="BrandFB" component={Video} durationInFrames={TOTAL} fps={30} width={1640} height={624} />
  <Composition id="BrandYT" component={Video} durationInFrames={TOTAL} fps={30} width={2560} height={1440} />
</>);
