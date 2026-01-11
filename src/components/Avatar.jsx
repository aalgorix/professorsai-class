// import { useAnimations, useGLTF } from "@react-three/drei";
// import { useFrame } from "@react-three/fiber";
// import { button, useControls } from "leva";
// import React, { useEffect, useRef, useState } from "react";

// import * as THREE from "three";
// import { useChat } from "../hooks/useChat";

// const facialExpressions = {
//   default: {},
//   smile: {
//     browInnerUp: 0.17,
//     eyeSquintLeft: 0.4,
//     eyeSquintRight: 0.44,
//     noseSneerLeft: 0.1700000727403593,
//     noseSneerRight: 0.14000002836874015,
//     mouthPressLeft: 0.61,
//     mouthPressRight: 0.41000000000000003,
//   },
//   funnyFace: {
//     jawLeft: 0.63,
//     mouthPucker: 0.53,
//     noseSneerLeft: 1,
//     noseSneerRight: 0.39,
//     mouthLeft: 1,
//     eyeLookUpLeft: 1,
//     eyeLookUpRight: 1,
//     cheekPuff: 0.9999924982764238,
//     mouthDimpleLeft: 0.414743888682652,
//     mouthRollLower: 0.32,
//     mouthSmileLeft: 0.35499733688813034,
//     mouthSmileRight: 0.35499733688813034,
//   },
//   sad: {
//     mouthFrownLeft: 1,
//     mouthFrownRight: 1,
//     mouthShrugLower: 0.78341,
//     browInnerUp: 0.452,
//     eyeSquintLeft: 0.72,
//     eyeSquintRight: 0.75,
//     eyeLookDownLeft: 0.5,
//     eyeLookDownRight: 0.5,
//     jawForward: 1,
//   },
//   surprised: {
//     eyeWideLeft: 0.5,
//     eyeWideRight: 0.5,
//     jawOpen: 0.351,
//     mouthFunnel: 1,
//     browInnerUp: 1,
//   },
//   angry: {
//     browDownLeft: 1,
//     browDownRight: 1,
//     eyeSquintLeft: 1,
//     eyeSquintRight: 1,
//     jawForward: 1,
//     jawLeft: 1,
//     mouthShrugLower: 1,
//     noseSneerLeft: 1,
//     noseSneerRight: 0.42,
//     eyeLookDownLeft: 0.16,
//     eyeLookDownRight: 0.16,
//     cheekSquintLeft: 1,
//     cheekSquintRight: 1,
//     mouthClose: 0.23,
//     mouthFunnel: 0.63,
//     mouthDimpleRight: 1,
//   },
//   crazy: {
//     browInnerUp: 0.9,
//     jawForward: 1,
//     noseSneerLeft: 0.5700000000000001,
//     noseSneerRight: 0.51,
//     eyeLookDownLeft: 0.39435766259644545,
//     eyeLookUpRight: 0.4039761421719682,
//     eyeLookInLeft: 0.9618479575523053,
//     eyeLookInRight: 0.9618479575523053,
//     jawOpen: 0.9618479575523053,
//     mouthDimpleLeft: 0.9618479575523053,
//     mouthDimpleRight: 0.9618479575523053,
//     mouthStretchLeft: 0.27893590769016857,
//     mouthStretchRight: 0.2885543872656917,
//     mouthSmileLeft: 0.5578718153803371,
//     mouthSmileRight: 0.38473918302092225,
//     tongueOut: 0.9618479575523053,
//   },
// };

// const corresponding = {
//   A: "viseme_PP",
//   B: "viseme_kk",
//   C: "viseme_I",
//   D: "viseme_AA",
//   E: "viseme_O",
//   F: "viseme_U",
//   G: "viseme_FF",
//   H: "viseme_TH",
//   X: "viseme_PP",
// };

// let setupMode = false;

// export function Avatar(props) {
//   const { nodes, materials, scene } = useGLTF(
//     "/models/av.glb"
//   );

//   const { message, onMessagePlayed, chat, playerCommand } = useChat();

//   const [lipsync, setLipsync] = useState();

//   useEffect(() => {
//     //console.log(message);
//     if (!message) {
//       setAnimation("Idle");
//       return;
//     }
//     setAnimation(message.animation);
//     setFacialExpression(message.facialExpression);
//     setLipsync(message.lipsync);
//     const audio = new Audio("data:audio/mp3;base64," + message.audio);
//     audio.play();
//     setAudio(audio);
//     audio.onended = onMessagePlayed;
//   }, [message]);

//   const { animations } = useGLTF("/models/animations.glb");

//   const group = useRef();
//   const { actions, mixer } = useAnimations(animations, group);
//   const [animation, setAnimation] = useState(
//     animations.find((a) => a.name === "Idle") ? "Idle" : animations[0].name // Check if Idle animation exists otherwise use first animation
//   );
//   useEffect(() => {
//     console.log(actions);
//     console.log(animation);
//     console.log(actions);
//     actions[animation]
//       .reset()
//       .fadeIn(mixer.stats.actions.inUse === 0 ? 0 : 0.5)
//       .play();
//     return () => actions[animation].fadeOut(0.5);
//   }, [animation]);

//   const lerpMorphTarget = (target, value, speed = 0.1) => {
//     scene.traverse((child) => {
//       if (child.isSkinnedMesh && child.morphTargetDictionary) {
//         const index = child.morphTargetDictionary[target];
//         if (
//           index === undefined ||
//           child.morphTargetInfluences[index] === undefined
//         ) {
//           return;
//         }
//         child.morphTargetInfluences[index] = THREE.MathUtils.lerp(
//           child.morphTargetInfluences[index],
//           value,
//           speed
//         );

//         if (!setupMode) {
//           try {
//             set({
//               [target]: value,
//             });
//           } catch (e) {}
//         }
//       }
//     });
//   };

//   const [blink, setBlink] = useState(false);
//   const [winkLeft, setWinkLeft] = useState(false);
//   const [winkRight, setWinkRight] = useState(false);
//   const [facialExpression, setFacialExpression] = useState("");
//   const [audio, setAudio] = useState();

//   useFrame(() => {
//     !setupMode &&
//       Object.keys(nodes.EyeLeft.morphTargetDictionary).forEach((key) => {
//         const mapping = facialExpressions[facialExpression];
//         if (key === "eyeBlinkLeft" || key === "eyeBlinkRight") {
//           return; // eyes wink/blink are handled separately
//         }
//         if (mapping && mapping[key]) {
//           lerpMorphTarget(key, mapping[key], 0.1);
//         } else {
//           lerpMorphTarget(key, 0, 0.1);
//         }
//       });

//     lerpMorphTarget("eyeBlinkLeft", blink || winkLeft ? 1 : 0, 0.5);
//     lerpMorphTarget("eyeBlinkRight", blink || winkRight ? 1 : 0, 0.5);

//     // LIPSYNC
//     if (setupMode) {
//       return;
//     }

//     const appliedMorphTargets = [];
//     if (message && lipsync) {
//       const currentAudioTime = audio.currentTime;
//       for (let i = 0; i < lipsync.mouthCues.length; i++) {
//         const mouthCue = lipsync.mouthCues[i];
//         if (
//           currentAudioTime >= mouthCue.start &&
//           currentAudioTime <= mouthCue.end
//         ) {
//           appliedMorphTargets.push(corresponding[mouthCue.value]);
//           lerpMorphTarget(corresponding[mouthCue.value], 1, 0.2);
//           break;
//         }
//       }
//     }

//     Object.values(corresponding).forEach((value) => {
//       if (appliedMorphTargets.includes(value)) {
//         return;
//       }
//       lerpMorphTarget(value, 0, 0.1);
//     });
//   });

//   useControls("FacialExpressions", {
//     chat: button(() => chat()),
//     winkLeft: button(() => {
//       setWinkLeft(true);
//       setTimeout(() => setWinkLeft(false), 300);
//     }),
//     winkRight: button(() => {
//       setWinkRight(true);
//       setTimeout(() => setWinkRight(false), 300);
//     }),
//     animation: {
//       value: animation,
//       options: animations.map((a) => a.name),
//       onChange: (value) => setAnimation(value),
//     },
//     facialExpression: {
//       options: Object.keys(facialExpressions),
//       onChange: (value) => setFacialExpression(value),
//     },
//     enableSetupMode: button(() => {
//       setupMode = true;
//     }),
//     disableSetupMode: button(() => {
//       setupMode = false;
//     }),
//     logMorphTargetValues: button(() => {
//       const emotionValues = {};
//       Object.keys(nodes.EyeLeft.morphTargetDictionary).forEach((key) => {
//         if (key === "eyeBlinkLeft" || key === "eyeBlinkRight") {
//           return; // eyes wink/blink are handled separately
//         }
//         const value =
//           nodes.EyeLeft.morphTargetInfluences[
//             nodes.EyeLeft.morphTargetDictionary[key]
//           ];
//         if (value > 0.01) {
//           emotionValues[key] = value;
//         }
//       });
//       //console.log(JSON.stringify(emotionValues, null, 2));
//     }),
//   });

//   const [, set] = useControls("MorphTarget", () =>
//     Object.assign(
//       {},
//       ...Object.keys(nodes.EyeLeft.morphTargetDictionary).map((key) => {
//         return {
//           [key]: {
//             label: key,
//             value: 0,
//             min: nodes.EyeLeft.morphTargetInfluences[
//               nodes.EyeLeft.morphTargetDictionary[key]
//             ],
//             max: 1,
//             onChange: (val) => {
//               if (setupMode) {
//                 lerpMorphTarget(key, val, 1);
//               }
//             },
//           },
//         };
//       })
//     )
//   );

//   useEffect(() => {
//     let blinkTimeout;
//     const nextBlink = () => {
//       blinkTimeout = setTimeout(() => {
//         setBlink(true);
//         setTimeout(() => {
//           setBlink(false);
//           nextBlink();
//         }, 200);
//       }, THREE.MathUtils.randInt(1000, 5000));
//     };
//     nextBlink();
//     return () => clearTimeout(blinkTimeout);
//   }, []);

//   return (
//     <group {...props} dispose={null} ref={group}>
//       <primitive object={nodes.Hips} />
//       <skinnedMesh
//         name="Wolf3D_Body"  
//         geometry={nodes.Wolf3D_Body.geometry}
//         material={materials.Wolf3D_Body}
//         skeleton={nodes.Wolf3D_Body.skeleton}
//       />
//       <skinnedMesh
//         name="Wolf3D_Outfit_Bottom"
//         geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
//         material={materials.Wolf3D_Outfit_Bottom}
//         skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
//       />
//       <skinnedMesh
//         name="Wolf3D_Outfit_Footwear"
//         geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
//         material={materials.Wolf3D_Outfit_Footwear}
//         skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
//       />
//       <skinnedMesh
//         name="Wolf3D_Outfit_Top"
//         geometry={nodes.Wolf3D_Outfit_Top.geometry}
//         material={materials.Wolf3D_Outfit_Top}
//         skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
//       />
//       <skinnedMesh
//         name="Wolf3D_Hair"
//         geometry={nodes.Wolf3D_Hair.geometry}
//         material={materials.Wolf3D_Hair}
//         skeleton={nodes.Wolf3D_Hair.skeleton}
//       />
//       <skinnedMesh
//         name="EyeLeft"
//         geometry={nodes.EyeLeft.geometry}
//         material={materials.Wolf3D_Eye}
//         skeleton={nodes.EyeLeft.skeleton}
//         morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
//         morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
//       />
//       <skinnedMesh
//         name="EyeRight"
//         geometry={nodes.EyeRight.geometry}
//         material={materials.Wolf3D_Eye}
//         skeleton={nodes.EyeRight.skeleton}
//         morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
//         morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
//       />
//       <skinnedMesh
//         name="Wolf3D_Head"
//         geometry={nodes.Wolf3D_Head.geometry}
//         material={materials.Wolf3D_Skin}
//         skeleton={nodes.Wolf3D_Head.skeleton}
//         morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
//         morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
//       />
//       <skinnedMesh
//         name="Wolf3D_Teeth"
//         geometry={nodes.Wolf3D_Teeth.geometry}
//         material={materials.Wolf3D_Teeth}
//         skeleton={nodes.Wolf3D_Teeth.skeleton}
//         morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
//         morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
//       />
//       <skinnedMesh
//       name="Wolf#D_Glasses"
//         geometry={nodes.Wolf3D_Glasses.geometry}
//         material={materials.Wolf3D_Glasses}
//         skeleton={nodes.Wolf3D_Glasses.skeleton}
//       />
//     </group>
//   );
// }

// useGLTF.preload("/models/av.glb");
// useGLTF.preload("/models/animations.glb");

import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { button, useControls } from "leva";
import React, { useEffect, useRef, useState } from "react";

import * as THREE from "three";
import { useChat } from "../hooks/useChat";

const facialExpressions = {
  default: {},
  smile: {
    browInnerUp: 0.17,
    eyeSquintLeft: 0.4,
    eyeSquintRight: 0.44,
    noseSneerLeft: 0.1700000727403593,
    noseSneerRight: 0.14000002836874015,
    mouthPressLeft: 0.61,
    mouthPressRight: 0.41000000000000003,
  },
  funnyFace: {
    jawLeft: 0.63,
    mouthPucker: 0.53,
    noseSneerLeft: 1,
    noseSneerRight: 0.39,
    mouthLeft: 1,
    eyeLookUpLeft: 1,
    eyeLookUpRight: 1,
    cheekPuff: 0.9999924982764238,
    mouthDimpleLeft: 0.414743888682652,
    mouthRollLower: 0.32,
    mouthSmileLeft: 0.35499733688813034,
    mouthSmileRight: 0.35499733688813034,
  },
  sad: {
    mouthFrownLeft: 1,
    mouthFrownRight: 1,
    mouthShrugLower: 0.78341,
    browInnerUp: 0.452,
    eyeSquintLeft: 0.72,
    eyeSquintRight: 0.75,
    eyeLookDownLeft: 0.5,
    eyeLookDownRight: 0.5,
    jawForward: 1,
  },
  surprised: {
    eyeWideLeft: 0.5,
    eyeWideRight: 0.5,
    jawOpen: 0.351,
    mouthFunnel: 1,
    browInnerUp: 1,
  },
  angry: {
    browDownLeft: 1,
    browDownRight: 1,
    eyeSquintLeft: 1,
    eyeSquintRight: 1,
    jawForward: 1,
    jawLeft: 1,
    mouthShrugLower: 1,
    noseSneerLeft: 1,
    noseSneerRight: 0.42,
    eyeLookDownLeft: 0.16,
    eyeLookDownRight: 0.16,
    cheekSquintLeft: 1,
    cheekSquintRight: 1,
    mouthClose: 0.23,
    mouthFunnel: 0.63,
    mouthDimpleRight: 1,
  },
  crazy: {
    browInnerUp: 0.9,
    jawForward: 1,
    noseSneerLeft: 0.5700000000000001,
    noseSneerRight: 0.51,
    eyeLookDownLeft: 0.39435766259644545,
    eyeLookUpRight: 0.4039761421719682,
    eyeLookInLeft: 0.9618479575523053,
    eyeLookInRight: 0.9618479575523053,
    jawOpen: 0.9618479575523053,
    mouthDimpleLeft: 0.9618479575523053,
    mouthDimpleRight: 0.9618479575523053,
    mouthStretchLeft: 0.27893590769016857,
    mouthStretchRight: 0.2885543872656917,
    mouthSmileLeft: 0.5578718153803371,
    mouthSmileRight: 0.38473918302092225,
    tongueOut: 0.9618479575523053,
  },
};

const corresponding = {
  A: "viseme_PP",
  B: "viseme_kk",
  C: "viseme_I",
  D: "viseme_AA",
  E: "viseme_O",
  F: "viseme_U",
  G: "viseme_FF",
  H: "viseme_TH",
  X: "viseme_PP",
};

let setupMode = false;

export function Avatar(props) {
  const { modelPath = "/models/av.glb" } = props;
  const { nodes, materials, scene } = useGLTF(modelPath);

  const { message, onMessagePlayed, chat, playerCommand } = useChat();

  const [lipsync, setLipsync] = useState();

  useEffect(() => {
    if (!message) {
      setAnimation("Idle");
      setFacialExpression("smile");
      setLipsync(null);
      setAudio(null);
      return;
    }
    
    console.log('🎭 Avatar received message:', message);
    
    // Handle chunk-based messages (new approach)
    if (message.isChunk) {
      console.log('🎵 Processing audio chunk:', message.sequence);
      
      // Set animation and expression for this chunk
      setAnimation(message.animation || "Talking_1");
      setFacialExpression(message.facialExpression || "smile");
      setLipsync(message.lipsync);
      
      // Verify lipsync data
      if (message.lipsync) {
        console.log('🎭 Avatar received lipsync data:', {
          mouthCues: message.lipsync.mouthCues?.length || 0,
          duration: message.lipsync.metadata?.duration || 'unknown',
          type: message.lipsync.metadata?.type || 'unknown'
        });
        console.log('🎭 First few visemes:', message.lipsync.mouthCues?.slice(0, 5).map(cue => `${cue.value}(${cue.start.toFixed(2)}-${cue.end.toFixed(2)})`).join(', '));
      } else {
        console.log('⚠️ No lipsync data received for chunk');
      }
      
      // Play audio chunk immediately
      if (message.audio) {
        try {
          // Stop and cleanup previous audio if it exists
          if (audio) {
            try {
              audio.pause();
              audio.currentTime = 0;
              audio.onended = null;
              audio.onerror = null;
              audio.oncanplaythrough = null;
            } catch (e) {
              console.warn('Error cleaning up previous audio:', e);
            }
          }
          
          const newAudio = new Audio("data:audio/mp3;base64," + message.audio);
          console.log('🔊 Playing audio chunk:', message.sequence);
          
          newAudio.oncanplaythrough = () => {
            try {
              // Scale lipsync timing to match the actual audio duration
              if (message.lipsync && isFinite(newAudio.duration) && newAudio.duration > 0) {
                const cues = message.lipsync.mouthCues || [];
                const lastEnd = cues.length > 0 ? cues[cues.length - 1].end : (message.lipsync.metadata?.duration || 0);
                const srcDuration = lastEnd > 0 ? lastEnd : (message.lipsync.metadata?.duration || 0);
                if (srcDuration > 0) {
                  const scale = newAudio.duration / srcDuration;
                  const scaledCues = cues.map(cue => ({
                    start: cue.start * scale,
                    end: Math.max(cue.start * scale, cue.end * scale),
                    value: cue.value
                  }));
                  setLipsync({
                    ...message.lipsync,
                    mouthCues: scaledCues,
                    metadata: {
                      ...(message.lipsync.metadata || {}),
                      duration: newAudio.duration,
                      type: ((message.lipsync.metadata?.type) || 'sample') + '_scaled'
                    }
                  });
                }
              }
            } catch (scaleErr) {
              console.warn('Lipsync scaling failed:', scaleErr);
            }
            newAudio.play().catch(e => {
              console.error('Audio chunk play failed:', e);
              onMessagePlayed();
            });
          };
          
          newAudio.onended = () => {
            console.log('🔊 Audio chunk ended:', message.sequence);
            // Don't reset animation/lipsync immediately for chunks
            // Let the next chunk or completion handle it
            onMessagePlayed();
          };
          
          newAudio.onerror = (e) => {
            console.error('Audio chunk error:', e);
            onMessagePlayed();
          };
          
          setAudio(newAudio);
        } catch (error) {
          console.error('Error creating audio chunk:', error);
          onMessagePlayed();
        }
      } else {
        // No audio in this chunk, just update visuals
        onMessagePlayed();
      }
      return;
    }
    
    // Handle complete messages (legacy approach)
    setAnimation(message.animation || "Talking_1");
    setFacialExpression(message.facialExpression || "smile");
    setLipsync(message.lipsync);
    
    // Handle audio playback for complete messages
    if (message.audio && !message.isTextOnly) {
      try {
        // Stop and cleanup previous audio if it exists
        if (audio) {
          try {
            audio.pause();
            audio.currentTime = 0;
            audio.onended = null;
            audio.onerror = null;
            audio.oncanplaythrough = null;
          } catch (e) {
            console.warn('Error cleaning up previous audio:', e);
          }
        }
        
        const newAudio = new Audio("data:audio/mp3;base64," + message.audio);
        console.log('🔊 Playing complete audio message');
        
        newAudio.oncanplaythrough = () => {
          newAudio.play().catch(e => {
            console.error('Audio play failed:', e);
            setTimeout(onMessagePlayed, 2000);
          });
        };
        
        newAudio.onended = () => {
          console.log('🔊 Complete audio ended, calling onMessagePlayed');
          setAnimation("Idle");
          setLipsync(null);
          onMessagePlayed();
        };
        
        newAudio.onerror = (e) => {
          console.error('Audio error:', e);
          setTimeout(onMessagePlayed, 1000);
        };
        
        setAudio(newAudio);
      } catch (error) {
        console.error('Error creating audio:', error);
        setTimeout(onMessagePlayed, 1000);
      }
    } else {
      // For text-only messages, auto-complete after a short delay
      console.log('📝 Text-only message, auto-completing');
      setTimeout(() => {
        setAnimation("Idle");
        setLipsync(null);
        onMessagePlayed();
      }, 2000);
    }
  }, [message, onMessagePlayed]);

  const { animations } = useGLTF("/models/animations.glb");

  const group = useRef();
  const { actions, mixer } = useAnimations(animations, group);

  // animation state can be:
  // - "Idle"
  // - ["Idle","Talk"]
  // - [{name:'Idle', weight:0.3}, {name:'Talk', weight:1}]
  const [animation, setAnimation] = useState(
    animations.find((a) => a.name === "Idle") ? "Idle" : animations[0].name
  );

  // --- NEW: helpers to play multiple actions and blend them ---
  useEffect(() => {
    if (!actions || !mixer) return;
  
    // stop everything (fade) - not used for layering
    const stopAll = (fade = 0.25) => {
      Object.values(actions).forEach((a) => {
        try {
          a.fadeOut(fade);
        } catch (e) {}
      });
    };
  
    /**
     * Play animations but avoid snapping:
     * - If an action is already running, don't reset() it (preserve its time).
     * - For new actions, fade them in.
     * - Do not fully fadeOut Idle when layering talking gestures; instead lower its weight.
     */
    const playAnimations = (animationsToPlay, options = {}) => {
      const list = Array.isArray(animationsToPlay)
        ? animationsToPlay.map((it) =>
            typeof it === "string" ? { name: it, weight: 1 } : it
          )
        : [{ name: animationsToPlay, weight: 1 }];
  
      const fadeDuration = options.fadeDuration ?? 0.35;
      const fadeOutOthers = options.fadeOutOthers ?? true;
  
      // Build set of requested names for quick lookup
      const requested = new Set(list.map((l) => l.name));
  
      // Fade out or reduce weight of actions not requested.
      Object.keys(actions).forEach((k) => {
        const a = actions[k];
        if (!requested.has(k)) {
          // If Idle is not requested we still maybe want to fade it out fully.
          // If Idle *is* requested but with lower weight, we won't fade it out here.
          if (k.toLowerCase().includes("idle") && requested.has("Idle")) {
            // keep Idle but reduce weight (handled later if present in list)
            return;
          }
          if (fadeOutOthers) {
            try {
              a.fadeOut(fadeDuration);
            } catch (e) {}
          }
        }
      });
  
      // Start or adjust requested actions
      list.forEach(({ name, weight = 1, loop = true, blend = "normal" }) => {
        const act = actions[name];
        if (!act) {
          console.warn("No action named", name);
          return;
        }
  
        // Configure loop
        if (loop === false) {
          act.setLoop(THREE.LoopOnce, 0);
          act.clampWhenFinished = true;
        } else {
          act.setLoop(THREE.LoopRepeat);
          act.clampWhenFinished = false;
        }
  
        // If the action is already running, don't reset it (prevents snapping)
        const alreadyRunning = typeof act.isRunning === "function" ? act.isRunning() : false;
  
        // Always enable and set time scale & weight
        act.enabled = true;
        act.setEffectiveTimeScale(1);
        act.setEffectiveWeight(weight);
  
        if (!alreadyRunning) {
          // For new actions, start from current mixer time for smoother blend:
          // - we avoid act.reset() so we don't snap the skeleton
          // - instead, set time to 0 and fadeIn (optional)
          try {
            // Start the action without a hard reset
            act.play();
            act.fadeIn(fadeDuration);
          } catch (e) {
            // fallback to reset+play if play fails
            try {
              act.reset();
              act.play();
              act.fadeIn(fadeDuration);
            } catch (ee) {}
          }
        } else {
          // If already running, just adjust weight and ensure it's playing
          act.setEffectiveWeight(weight);
          if (!act.isRunning()) {
            act.play();
          }
        }
      });
    };
  
    // Apply the animation state (same as before)
    if (!animation) return;
    playAnimations(animation, { fadeDuration: 0.35, fadeOutOthers: true });
  
    return () => {
      // We do not aggressively stop everything here to avoid snapping when unmounting quickly.
      // But we can fade actions gently if needed.
      stopAll(0.2);
    };
  }, [actions, animation, mixer]);
  

  // --- morph target / lipsync logic left mostly unchanged ---
  const lerpMorphTarget = (target, value, speed = 0.1) => {
    scene.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) {
        const index = child.morphTargetDictionary[target];
        if (
          index === undefined ||
          child.morphTargetInfluences[index] === undefined
        ) {
          return;
        }
        child.morphTargetInfluences[index] = THREE.MathUtils.lerp(
          child.morphTargetInfluences[index],
          value,
          speed
        );

        if (!setupMode) {
          try {
            set({
              [target]: value,
            });
          } catch (e) {}
        }
      }
    });
  };

  const [blink, setBlink] = useState(false);
  const [winkLeft, setWinkLeft] = useState(false);
  const [winkRight, setWinkRight] = useState(false);
  const [facialExpression, setFacialExpression] = useState("");
  const [audio, setAudio] = useState();

  useFrame(() => {
    !setupMode &&
      Object.keys(nodes.EyeLeft.morphTargetDictionary).forEach((key) => {
        const mapping = facialExpressions[facialExpression];
        if (key === "eyeBlinkLeft" || key === "eyeBlinkRight") {
          return; // eyes wink/blink are handled separately
        }
        if (mapping && mapping[key]) {
          lerpMorphTarget(key, mapping[key], 0.1);
        } else {
          lerpMorphTarget(key, 0, 0.1);
        }
      });

    lerpMorphTarget("eyeBlinkLeft", blink || winkLeft ? 1 : 0, 0.5);
    lerpMorphTarget("eyeBlinkRight", blink || winkRight ? 1 : 0, 0.5);

    // LIPSYNC
    if (setupMode) {
      return;
    }

    const appliedMorphTargets = [];
    if (message && lipsync && lipsync.mouthCues && audio) {
      const currentAudioTime = audio.currentTime;
      
      // Only log every 10th frame to reduce console spam
      if (Math.floor(currentAudioTime * 10) % 10 === 0) {
        console.log(`🎵 Lipsync: currentTime=${currentAudioTime.toFixed(2)}s, mouthCues=${lipsync.mouthCues.length}`);
      }
      
      for (let i = 0; i < lipsync.mouthCues.length; i++) {
        const mouthCue = lipsync.mouthCues[i];
        if (
          currentAudioTime >= mouthCue.start &&
          currentAudioTime <= mouthCue.end
        ) {
          const viseme = corresponding[mouthCue.value];
          if (viseme) {
            appliedMorphTargets.push(viseme);
            lerpMorphTarget(viseme, 1, 0.2);
            console.log(`👄 Applying viseme: ${mouthCue.value} -> ${viseme} at ${currentAudioTime.toFixed(2)}s`);
          } else {
            console.warn(`⚠️ No mapping found for viseme: ${mouthCue.value}`);
          }
          break;
        }
      }
      
      // If no viseme is active, ensure we're not stuck with a previous one
      if (appliedMorphTargets.length === 0) {
        // Default to closed mouth when no specific viseme is active
        const defaultViseme = corresponding['A']; // viseme_PP (closed)
        if (defaultViseme) {
          appliedMorphTargets.push(defaultViseme);
          lerpMorphTarget(defaultViseme, 0.3, 0.1); // Subtle closed mouth
        }
      }
    } else if (message && !lipsync) {
      console.log('⚠️ Message exists but no lipsync data available');
    }

    // Reset all mouth shapes that aren't currently active
    Object.values(corresponding).forEach((value) => {
      if (appliedMorphTargets.includes(value)) {
        return;
      }
      lerpMorphTarget(value, 0, 0.1);
    });
  });

  // --- LEVA controls (added examples that show multi-animation usage) ---
  useControls("FacialExpressions", {
    chat: button(() => chat()),
    winkLeft: button(() => {
      setWinkLeft(true);
      setTimeout(() => setWinkLeft(false), 300);
    }),
    winkRight: button(() => {
      setWinkRight(true);
      setTimeout(() => setWinkRight(false), 300);
    }),
    animation: {
      value: animation,
      options: animations.map((a) => a.name),
      onChange: (value) => setAnimation(value),
    },
    facialExpression: {
      options: Object.keys(facialExpressions),
      onChange: (value) => setFacialExpression(value),
    },
    // convenience: play Idle + Talk together
    playIdleTalk: button(() => {
      setAnimation([
        { name: "Idle", weight: 1 },
        // { name: "Talking_1", weight: 0.4 },
        { name: "Talking_0", weight: 0.4 },
        // { name: "Talking_2", weight: 0.9 },
      ]);
    }),
    // convenience: Idle + Gesture example
    playIdleGesture: button(() => {
      setAnimation([
        { name: "Idle", weight: 1 },
        { name: "Talking_1", weight: 0.4 }, // replace with an actual gesture clip in your glb
      ]);
    }),
    enableSetupMode: button(() => {
      setupMode = true;
    }),
    disableSetupMode: button(() => {
      setupMode = false;
    }),
    logMorphTargetValues: button(() => {
      const emotionValues = {};
      Object.keys(nodes.EyeLeft.morphTargetDictionary).forEach((key) => {
        if (key === "eyeBlinkLeft" || key === "eyeBlinkRight") {
          return; // eyes wink/blink are handled separately
        }
        const value =
          nodes.EyeLeft.morphTargetInfluences[
            nodes.EyeLeft.morphTargetDictionary[key]
          ];
        if (value > 0.01) {
          emotionValues[key] = value;
        }
      });
      // console.log(JSON.stringify(emotionValues, null, 2));
    }),
  });

  const [, set] = useControls("MorphTarget", () =>
    Object.assign(
      {},
      ...Object.keys(nodes.EyeLeft.morphTargetDictionary).map((key) => {
        return {
          [key]: {
            label: key,
            value: 0,
            min: nodes.EyeLeft.morphTargetInfluences[
              nodes.EyeLeft.morphTargetDictionary[key]
            ],
            max: 1,
            onChange: (val) => {
              if (setupMode) {
                lerpMorphTarget(key, val, 1);
              }
            },
          },
        };
      })
    )
  );

  useEffect(() => {
    let blinkTimeout;
    const nextBlink = () => {
      blinkTimeout = setTimeout(() => {
        setBlink(true);
        setTimeout(() => {
          setBlink(false);
          nextBlink();
        }, 200);
      }, THREE.MathUtils.randInt(1000, 5000));
    };
    nextBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);

  useEffect(() => {
    if (!playerCommand) return;
    if (playerCommand.type === 'pause') {
      if (audio) {
        try { audio.pause(); } catch (e) {}
      }
    } else if (playerCommand.type === 'resume') {
      if (audio) {
        try { audio.play(); } catch (e) {}
      }
    } else if (playerCommand.type === 'stop') {
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
          audio.onended = null;
          audio.onerror = null;
          audio.oncanplaythrough = null;
          audio.src = '';
        } catch (e) {
          console.warn('Error stopping audio:', e);
        }
      }
      setAudio(null);
      setAnimation("Idle");
      setLipsync(null);
    }
  }, [playerCommand, audio]);

  return (
    <group {...props} dispose={null} ref={group}>
      <primitive object={nodes.Hips} />
      <skinnedMesh
        name="Wolf3D_Body"
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Bottom"
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Footwear"
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Outfit_Top"
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
      />
      <skinnedMesh
        name="Wolf3D_Hair"
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
      />
      <skinnedMesh
        name="EyeLeft"
        geometry={nodes.EyeLeft.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeLeft.skeleton}
        morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
      />
      <skinnedMesh
        name="EyeRight"
        geometry={nodes.EyeRight.geometry}
        material={materials.Wolf3D_Eye}
        skeleton={nodes.EyeRight.skeleton}
        morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
        morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Head"
        geometry={nodes.Wolf3D_Head.geometry}
        material={materials.Wolf3D_Skin}
        skeleton={nodes.Wolf3D_Head.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf3D_Teeth"
        geometry={nodes.Wolf3D_Teeth.geometry}
        material={materials.Wolf3D_Teeth}
        skeleton={nodes.Wolf3D_Teeth.skeleton}
        morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
        morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
      />
      <skinnedMesh
        name="Wolf#D_Glasses"
        geometry={nodes.Wolf3D_Glasses.geometry}
        material={materials.Wolf3D_Glasses}
        skeleton={nodes.Wolf3D_Glasses.skeleton}
      />
    </group>
  );
}

useGLTF.preload("/models/av.glb");
useGLTF.preload("/models/male_teacher.glb");
useGLTF.preload("/models/animations.glb");
