import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { button, useControls } from "leva";
import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";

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

export function AvatarMale(props) {
  const { nodes, materials, scene } = useGLTF("/models/male_teacher.glb");

  const { message, onMessagePlayed, chat, playerCommand } = useChat();

  const [lipsync, setLipsync] = useState();

  useEffect(() => {
    if (!message) {
      // Use 3rd animation (index 2) as Idle
      setAnimation("Idle");
      setFacialExpression("smile");
      setLipsync(null);
      setAudio(null);
      return;
    }
    
    console.log('🎭 Avatar received message:', message);
    
    if (message.isChunk) {
      console.log('🎵 Processing audio chunk:', message.sequence);
      
      // Use 6th animation (index 5) as Talking_1
      setAnimation(mapAnimName(message.animation) || "Talking_1");
      setFacialExpression(message.facialExpression || "smile");
      console.log('🎭 MALE AVATAR: Setting lipsync from message:', {
        hasLipsync: !!message.lipsync,
        mouthCuesCount: message.lipsync?.mouthCues?.length || 0
      });
      setLipsync(message.lipsync);
      
      if (message.audio) {
        try {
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
        onMessagePlayed();
      }
      return;
    }
    
    // Use 6th animation (index 5) as Talking_1
    setAnimation(mapAnimName(message.animation) || "Talking_1");
    setFacialExpression(message.facialExpression || "smile");
    setLipsync(message.lipsync);
    
    if (message.audio && !message.isTextOnly) {
      try {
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
          // Use 3rd animation (index 2) as Idle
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
      console.log('📝 Text-only message, auto-completing');
      setTimeout(() => {
        // Use 3rd animation (index 2) as Idle
        setAnimation("Idle");
        setLipsync(null);
        onMessagePlayed();
      }, 2000);
    }
  }, [message, onMessagePlayed]);

  const { animations } = useGLTF("/models/male_animations.glb");

  // Indices for male animation clips
  const IDLE_INDEX = 2;
  const TALK_INDEX = 5; // talking_1_001 per console log

  // Only expose two clips: Idle and Talking_1
  const availableAnimations = useMemo(() => {
    const clips = [];
    if (animations[IDLE_INDEX]) {
      animations[IDLE_INDEX].name = "Idle";
      clips.push(animations[IDLE_INDEX]);
    }
    if (animations[TALK_INDEX]) {
      animations[TALK_INDEX].name = "Talking_1";
      clips.push(animations[TALK_INDEX]);
    }
    return clips;
  }, [animations]);

  // Map generic names to our two canonical names
  const mapAnimName = useCallback((name) => {
    const n = (name || "").toLowerCase();
    if (n.includes("idle")) return "Idle";
    if (n.startsWith("talking")) return "Talking_1";
    return name;
  }, []);

  // Debug: Log only the two active animations
  useEffect(() => {
    console.log('🎬 Male Animations (active):', availableAnimations.length);
    availableAnimations.forEach((anim, index) => {
      const tag = index === 0 ? '👉 [IDLE]' : index === 1 ? '👉 [TALKING]' : '';
      console.log(`  Index ${index}: "${anim.name}" - Duration: ${anim.duration?.toFixed?.(2)}s ${tag}`);
    });
    console.log('\n✅ Using: Idle="Idle" | Talking="Talking_1"');
  }, [availableAnimations]);

  // Debug: Log available morph targets (visemes) on the male model
  useEffect(() => {
    console.log('🔍 ========== MALE MODEL VISEME CHECK ==========');
    
    // Find all meshes with viseme morph targets
    const visemeMeshes = [];
    scene.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) {
        const targets = Object.keys(child.morphTargetDictionary);
        const visemes = targets.filter(k => k.toLowerCase().includes('viseme'));
        if (visemes.length > 0) {
          visemeMeshes.push({ name: child.name, visemes, allTargets: targets });
        }
      }
    });
    
    console.log(`� Found ${visemeMeshes.length} meshes with viseme morph targets:`);
    visemeMeshes.forEach(mesh => {
      console.log(`  📦 ${mesh.name}: ${mesh.visemes.length} visemes`);
      console.log(`     Visemes:`, mesh.visemes);
    });
    
    // Check our mapping against actual model visemes
    console.log('\n🔍 MAPPING CHECK:');
    const allModelVisemes = new Set();
    visemeMeshes.forEach(m => m.visemes.forEach(v => allModelVisemes.add(v)));
    
    console.log('📋 Model has these visemes:', Array.from(allModelVisemes));
    console.log('📋 Our mapping uses:', Object.values(corresponding));
    
    // Check each mapping
    Object.entries(corresponding).forEach(([phoneme, viseme]) => {
      const exists = allModelVisemes.has(viseme);
      console.log(`  ${phoneme} -> ${viseme}: ${exists ? '✅' : '❌ MISSING'}`);
    });
    
    // Check for visemes on model that we're NOT using
    const usedVisemes = new Set(Object.values(corresponding));
    const unusedVisemes = Array.from(allModelVisemes).filter(v => !usedVisemes.has(v));
    if (unusedVisemes.length > 0) {
      console.log('\n⚠️ Model has these visemes that we are NOT using:', unusedVisemes);
    }
    
    console.log('🔍 ========================================');
  }, [scene]);

  const group = useRef();
  const { actions, mixer } = useAnimations(availableAnimations, group);

  // Default to Idle
  const [animation, setAnimation] = useState("Idle");

  useEffect(() => {
    // Wait until actions are populated with our two animation clips
    if (!actions || !mixer || !actions["Idle"] || !actions["Talking_1"]) return;
  
    const stopAll = (fade = 0.25) => {
      Object.values(actions).forEach((a) => {
        try {
          a.fadeOut(fade);
        } catch (e) {}
      });
    };
  
    const playAnimations = (animationsToPlay, options = {}) => {
      const list = Array.isArray(animationsToPlay)
        ? animationsToPlay.map((it) =>
            typeof it === "string" ? { name: it, weight: 1 } : it
          )
        : [{ name: animationsToPlay, weight: 1 }];
  
      const fadeDuration = options.fadeDuration ?? 0.35;
      const fadeOutOthers = options.fadeOutOthers ?? true;
  
      const requested = new Set(list.map((l) => l.name));
  
      Object.keys(actions).forEach((k) => {
        const a = actions[k];
        if (!requested.has(k)) {
          if (k === "Idle" && requested.has("Idle")) {
            return;
          }
          if (fadeOutOthers) {
            try {
              a.fadeOut(fadeDuration);
            } catch (e) {}
          }
        }
      });
  
      list.forEach(({ name, weight = 1, loop = true, blend = "normal" }) => {
        const act = actions[name];
        if (!act) {
          console.warn("No action named", name, "- available:", Object.keys(actions));
          return;
        }
  
        if (loop === false) {
          act.setLoop(THREE.LoopOnce, 0);
          act.clampWhenFinished = true;
        } else {
          act.setLoop(THREE.LoopRepeat);
          act.clampWhenFinished = false;
        }
  
        const alreadyRunning = typeof act.isRunning === "function" ? act.isRunning() : false;
  
        act.enabled = true;
        act.setEffectiveTimeScale(1);
        act.setEffectiveWeight(weight);
  
        if (!alreadyRunning) {
          try {
            act.play();
            act.fadeIn(fadeDuration);
          } catch (e) {
            try {
              act.reset();
              act.play();
              act.fadeIn(fadeDuration);
            } catch (ee) {}
          }
        } else {
          act.setEffectiveWeight(weight);
          if (!act.isRunning()) {
            act.play();
          }
        }
      });
    };
  
    if (!animation) return;
    playAnimations(animation, { fadeDuration: 0.35, fadeOutOthers: true });
  
    return () => {
      stopAll(0.2);
    };
  }, [actions, animation, mixer]);
  

  const visemeDebugRef = useRef({ lastLog: 0, appliedCount: 0 });

  const lerpMorphTarget = (target, value, speed = 0.1) => {
    let found = false;
    scene.traverse((child) => {
      if (child.isSkinnedMesh && child.morphTargetDictionary) {
        const index = child.morphTargetDictionary[target];
        if (
          index === undefined ||
          child.morphTargetInfluences[index] === undefined
        ) {
          return;
        }
        found = true;
        const oldValue = child.morphTargetInfluences[index];
        child.morphTargetInfluences[index] = THREE.MathUtils.lerp(
          oldValue,
          value,
          speed
        );
        // Log first time a viseme is applied with significant change
        if (target.startsWith('viseme_') && value > 0.5 && oldValue < 0.1) {
          console.log(`✅ MORPH TARGET SET: ${target} on ${child.name}: ${oldValue.toFixed(2)} -> ${child.morphTargetInfluences[index].toFixed(2)}`);
        }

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
  const hasLoggedVisemeState = useRef(false);

  // Reset log flag when audio changes
  useEffect(() => {
    if (audio) {
      hasLoggedVisemeState.current = false;
    }
  }, [audio]);

  useFrame(() => {
    // Log viseme state once when audio starts
    if (audio && !hasLoggedVisemeState.current) {
      hasLoggedVisemeState.current = true;
      console.log('🎭 MALE AVATAR useFrame check:', {
        hasMessage: !!message,
        hasLipsync: !!lipsync,
        hasMouthCues: !!(lipsync?.mouthCues),
        mouthCuesLength: lipsync?.mouthCues?.length || 0,
        hasAudio: !!audio,
        audioCurrentTime: audio?.currentTime
      });
    }
    !setupMode &&
      Object.keys(nodes.EyeLeft.morphTargetDictionary).forEach((key) => {
        const mapping = facialExpressions[facialExpression];
        // Skip blink and viseme targets - visemes are handled separately below
        if (key === "eyeBlinkLeft" || key === "eyeBlinkRight" || key.startsWith("viseme_")) {
          return;
        }
        if (mapping && mapping[key]) {
          lerpMorphTarget(key, mapping[key], 0.1);
        } else {
          lerpMorphTarget(key, 0, 0.1);
        }
      });

    lerpMorphTarget("eyeBlinkLeft", blink || winkLeft ? 1 : 0, 0.5);
    lerpMorphTarget("eyeBlinkRight", blink || winkRight ? 1 : 0, 0.5);

    if (setupMode) {
      return;
    }

    const appliedMorphTargets = [];
    
    if (message && lipsync && lipsync.mouthCues && audio) {
      const currentAudioTime = audio.currentTime;
      const now = Date.now();
      
      // Find matching mouth cue for current audio time
      let matchedCue = null;
      for (let i = 0; i < lipsync.mouthCues.length; i++) {
        const mouthCue = lipsync.mouthCues[i];
        if (currentAudioTime >= mouthCue.start && currentAudioTime <= mouthCue.end) {
          matchedCue = mouthCue;
          break;
        }
      }
      
      if (matchedCue) {
        const viseme = corresponding[matchedCue.value];
        if (viseme) {
          appliedMorphTargets.push(viseme);
          lerpMorphTarget(viseme, 1, 0.3); // Increased speed for more visible change
          visemeDebugRef.current.appliedCount++;
          
          // Log every 500ms to avoid spam
          if (now - visemeDebugRef.current.lastLog > 500) {
            visemeDebugRef.current.lastLog = now;
            console.log(`👄 APPLYING: ${matchedCue.value} -> ${viseme} at ${currentAudioTime.toFixed(2)}s (applied ${visemeDebugRef.current.appliedCount}x)`);
          }
        } else {
          console.warn(`⚠️ No mapping for: ${matchedCue.value}`);
        }
      }
      
      if (appliedMorphTargets.length === 0) {
        const defaultViseme = corresponding['A'];
        if (defaultViseme) {
          appliedMorphTargets.push(defaultViseme);
          lerpMorphTarget(defaultViseme, 0.3, 0.1);
        }
      }
    }

    Object.values(corresponding).forEach((value) => {
      if (appliedMorphTargets.includes(value)) {
        return;
      }
      lerpMorphTarget(value, 0, 0.1);
    });
  });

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
      options: availableAnimations.map((a) => a.name),
      onChange: (value) => setAnimation(value),
    },
    facialExpression: {
      options: Object.keys(facialExpressions),
      onChange: (value) => setFacialExpression(value),
    },
    playIdleTalk: button(() => {
      setAnimation([
        { name: "Idle", weight: 1 },
        { name: "Talking_1", weight: 0.4 },
      ]);
    }),
    playIdleGesture: button(() => {
      setAnimation([
        { name: "Idle", weight: 1 },
        { name: "Talking_1", weight: 0.4 },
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
          return;
        }
        const value =
          nodes.EyeLeft.morphTargetInfluences[
            nodes.EyeLeft.morphTargetDictionary[key]
          ];
        if (value > 0.01) {
          emotionValues[key] = value;
        }
      });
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
      // Use 3rd animation (index 2) as Idle
      setAnimation("Idle");
      setLipsync(null);
    }
  }, [playerCommand, audio]);

  return (
    <group {...props} dispose={null} ref={group}>
      <primitive object={nodes.Hips} />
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
        geometry={nodes.Wolf3D_Hair.geometry}
        material={materials.Wolf3D_Hair}
        skeleton={nodes.Wolf3D_Hair.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Glasses.geometry}
        material={materials.Wolf3D_Glasses}
        skeleton={nodes.Wolf3D_Glasses.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Body.geometry}
        material={materials.Wolf3D_Body}
        skeleton={nodes.Wolf3D_Body.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Bottom.geometry}
        material={materials.Wolf3D_Outfit_Bottom}
        skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
        material={materials.Wolf3D_Outfit_Footwear}
        skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
      />
      <skinnedMesh
        geometry={nodes.Wolf3D_Outfit_Top.geometry}
        material={materials.Wolf3D_Outfit_Top}
        skeleton={nodes.Wolf3D_Outfit_Top.skeleton}
      />
    </group>
  );
}

useGLTF.preload("/models/male_teacher.glb");
useGLTF.preload("/models/male_animations.glb");
