// App entry — wires Tweaks to the MindMap.
const { useState: useState_app } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "paper": "cream",
  "accent": "olive",
  "font": "fraunces"
}/*EDITMODE-END*/;

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  return (
    <>
      <MindMap tweaks={tweaks} />
      <TweaksPanel title="Tweaks">
          <TweakSection title="Paper">
            <TweakRadio
              value={tweaks.paper}
              onChange={(v) => setTweak("paper", v)}
              options={[
                { value: "cream", label: "Cream" },
                { value: "bone", label: "Bone" },
                { value: "sand", label: "Sand" },
                { value: "mist", label: "Mist" },
              ]}
            />
          </TweakSection>
          <TweakSection title="Accent">
            <TweakRadio
              value={tweaks.accent}
              onChange={(v) => setTweak("accent", v)}
              options={[
                { value: "olive", label: "Olive" },
                { value: "sage", label: "Sage" },
                { value: "bronze", label: "Bronze" },
                { value: "ink", label: "Ink" },
              ]}
            />
          </TweakSection>
          <TweakSection title="Font">
            <TweakRadio
              value={tweaks.font}
              onChange={(v) => setTweak("font", v)}
              options={[
                { value: "fraunces", label: "Fraunces" },
                { value: "playfair", label: "Playfair" },
                { value: "dm", label: "DM Serif" },
              ]}
            />
          </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
