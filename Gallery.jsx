import React, { useState, useEffect, useRef } from 'react';

const Gallery = ({ photos, containerWidth = 680 }) => {
  const [photoHeights, setPhotoHeights] = useState([]);
  const [maxHeight, setMaxHeight] = useState(0);

  const calculateScaledHeight = (naturalWidth, naturalHeight) => {
    return (naturalHeight / naturalWidth) * containerWidth;
  };

  useEffect(() => {
    let isMounted = true;

    const loadHeights = async () => {
      const heights = await Promise.all(
        photos.map(photo => {
          return new Promise(resolve => {
            const img = new Image();
            img.src = photo.src;
            img.onload = () => {
              resolve(calculateScaledHeight(img.naturalWidth, img.naturalHeight));
            };
          });
        })
      );

      if (isMounted) {
        setPhotoHeights(heights);
        setMaxHeight(Math.max(...heights));
      }
    };

    loadHeights();

    return () => {
      isMounted = false;
    };
  }, [photos, containerWidth]);

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      {photos.map((photo, i) => {
        const height = photoHeights[i] || 0;
        const showOverlay = height < maxHeight;

        return (
          <div
            key={photo.id || i}
            style={{
              position: 'relative',
              width: containerWidth,
              height: maxHeight,
              overflow: 'hidden',
              backgroundColor: showOverlay ? 'rgba(0, 0, 0, 0.1)' : 'transparent',
            }}
          >
            <img
              src={photo.src}
              alt=""
              style={{
                width: '100%',
                height: height,
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto',
                position: 'absolute',
                top: showOverlay ? (maxHeight - height) / 2 : 0,
                left: 0,
                right: 0,
              }}
            />
            {showOverlay && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: (maxHeight - height) / 2,
                  background: 'rgba(0,0,0,0.1)',
                }}
              />
            )}
            {showOverlay && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: (maxHeight - height) / 2,
                  background: 'rgba(0,0,0,0.1)',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Gallery;
