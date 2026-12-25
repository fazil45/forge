import BorderBeam from "border-beam";
import React from "react";
import { Button } from "./Button";
import { ThinkingOrb } from "thinking-orbs";
import SpecularButton from "./SpecularButton";

const ChatInput = ({
  promptForm,
  starters,
  building,
  isPending,
  choose,
}: {
  promptForm: any;
  starters: string[];
  building: boolean;
  isPending: boolean;
  choose: (starter: string) => string;
}) => {
  return (
    <div className="flex w-full max-w-170 flex-col items-center gap-4 select-none">
      <BorderBeam
        size="md"
        colorVariant="colorful"
        strength={0.7}
        theme="dark"
        className="w-full max-w-170"
      >
        <div className="relative w-full rounded-2xl border border-[#39305a] bg-[#171620] p-1 text-left shadow-[0_18px_60px_rgba(0,0,0,.24)] transition-colors focus-within:border-[#8174d0] focus-within:shadow-[0_0_0_3px_rgba(169,154,252,.12),0_18px_60px_rgba(0,0,0,.24)]">
          <div className="relative w-full rounded-xl bg-[#171620] p-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                promptForm.handleSubmit();
              }}
            >
              <promptForm.Field
                name="prompt"
                children={(field: {
                  handleChange: (value: string) => void;
                  state: { value: string };
                }) => (
                  <div>
                    <textarea
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      value={field.state.value}
                      disabled={building}
                      aria-label="Describe what you want to build"
                      rows={4}
                      className="w-full resize-none bg-transparent px-1 py-1 text-sm leading-6 text-[#eeeaf5] outline-none placeholder:text-[#686574] disabled:cursor-not-allowed disabled:opacity-60"
                      placeholder="Describe what you want to build..."
                    />
                    <div className="mt-3 flex flex-col gap-3 border-t border-[#2e2b3a] pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-[11px] leading-5 text-[#777382]">
                        Be specific about the experience
                      </span>
                      <Button
                        type="submit"
                        disabled={building || isPending}
                        className="w-full px-4 py-2.5 text-[11px] font-bold sm:w-auto"
                      >
                        {building ? (
                          <>
                            <ThinkingOrb
                              state="weaving"
                              size={20}
                              theme="dark"
                              aria-hidden="true"
                            />
                            Scaffolding...
                          </>
                        ) : (
                          "Start building"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              />
            </form>
          </div>
        </div>
      </BorderBeam>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[10px] text-[#6f6d79]">
        <span>Try an idea</span>
        {starters.map((starter) => (
          <SpecularButton
            key={starter}
            onClick={() => promptForm.setFieldValue("prompt", choose(starter))}
            className="cursor-pointer rounded-full border border-[#2b2d37] bg-[#161820] px-2.5 py-1.5 text-[#96939f] hover:border-[#625789] hover:text-[#dbd5ee]"
          >
            {starter}
          </SpecularButton>
        ))}
      </div>
    </div>
  );
};

export default ChatInput;
