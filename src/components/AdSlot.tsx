import React, { useEffect, useRef } from 'react';

interface AdSlotProps {
  htmlCode: string;
  className?: string;
  id?: string;
}

export default function AdSlot({ htmlCode, className = '', id }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !htmlCode) return;

    // Clear previous elements
    containerRef.current.innerHTML = '';

    // Create a temporary container wrapper
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlCode;

    // Append nodes and evaluate script elements so they execute cleanly
    Array.from(tempDiv.childNodes).forEach((node) => {
      if (node.nodeName === 'SCRIPT') {
        const oldScript = node as HTMLScriptElement;
        const newScript = document.createElement('script');
        
        // Copy standard attributes of the script tag
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });

        // Copy inline JS content if present
        if (oldScript.innerHTML) {
          newScript.innerHTML = oldScript.innerHTML;
        }

        containerRef.current?.appendChild(newScript);
      } else {
        // Clone and map standard non-script HTML elements (iframe, divs, etc.)
        containerRef.current?.appendChild(node.cloneNode(true));
      }
    });
  }, [htmlCode]);

  return <div ref={containerRef} className={className} id={id} />;
}
