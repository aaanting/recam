import { useEffect, useRef, useState } from "react";
import styles from "./DescriptionText.module.css";

type DescriptionTextProps = {
  text: string;
};

function DescriptionText({ text }: DescriptionTextProps) {
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = textRef.current;
    if (!element || expanded) {
      return;
    }

    const observer = new ResizeObserver(() => {
      setIsLong(element.scrollHeight > element.clientHeight);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [expanded]);

  return (
    <>
      <p
        ref={textRef}
        className={
          expanded ? styles.text : `${styles.text} ${styles.collapsed}`
        }
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </>
  );
}

export default DescriptionText;
