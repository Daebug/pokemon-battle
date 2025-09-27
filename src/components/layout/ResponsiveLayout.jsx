import React from 'react';

/**
 * ResponsiveLayout - A component for creating responsive grid layouts
 * 
 * Props:
 * - cols: Object defining column counts at different breakpoints (default: {xs: 1, sm: 2, md: 3, lg: 4})
 * - gap: Spacing between grid items (default: "md")
 * - children: Content to be rendered in the grid
 * - className: Additional CSS classes
 */
const ResponsiveLayout = ({ 
  cols = { xs: 1, sm: 2, md: 3, lg: 4 }, 
  gap = "md", 
  children, 
  className = "" 
}) => {
  // Generate class name based on column settings
  const getColumnsClass = () => {
    const baseClass = 'retro-grid';
    
    // Custom CSS variable to control grid columns
    const colStyles = {
      '--cols-xs': cols.xs || 1,
      '--cols-sm': cols.sm || 2,
      '--cols-md': cols.md || 3,
      '--cols-lg': cols.lg || 4,
      '--grid-gap': `var(--spacing-${gap})`
    };
    
    return { baseClass, colStyles };
  };
  
  const { baseClass, colStyles } = getColumnsClass();
  
  return (
    <div 
      className={`${baseClass} ${className}`} 
      style={colStyles}
    >
      {children}
    </div>
  );
};

/**
 * Container component for page content
 * 
 * Props:
 * - fluid: Whether to use full width or constrained width
 * - children: Content to be rendered
 * - className: Additional CSS classes
 */
export const Container = ({ 
  fluid = false, 
  children, 
  className = "" 
}) => {
  return (
    <div className={`container-${fluid ? 'fluid' : 'std'} ${className}`}>
      {children}
    </div>
  );
};

/**
 * Row component for flexbox grid
 * 
 * Props:
 * - children: Content to be rendered
 * - className: Additional CSS classes
 * - gap: Spacing between columns
 * - alignItems: Vertical alignment of items (start, center, end, stretch)
 * - justifyContent: Horizontal alignment (start, center, end, between, around)
 */
export const Row = ({ 
  children, 
  className = "", 
  gap = "md",
  alignItems = "stretch",
  justifyContent = "start"
}) => {
  const style = {
    '--row-gap': `var(--spacing-${gap})`
  };
  
  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };
  
  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly'
  };
  
  return (
    <div 
      className={`flex flex-wrap ${alignClasses[alignItems]} ${justifyClasses[justifyContent]} gap-${gap} ${className}`} 
      style={style}
    >
      {children}
    </div>
  );
};

/**
 * Column component for flexbox grid
 * 
 * Props:
 * - children: Content to be rendered
 * - className: Additional CSS classes
 * - xs, sm, md, lg, xl: Column spans at different breakpoints
 */
export const Col = ({ 
  children, 
  className = "", 
  xs = 12, 
  sm, 
  md, 
  lg, 
  xl 
}) => {
  // Generate responsive classes
  const generateColClass = (size, value) => {
    if (value === undefined) return '';
    const width = (value / 12) * 100;
    return `${size === 'xs' ? '' : `${size}:`}w-[${width}%]`;
  };
  
  const xsClass = generateColClass('xs', xs);
  const smClass = generateColClass('sm', sm);
  const mdClass = generateColClass('md', md);
  const lgClass = generateColClass('lg', lg);
  const xlClass = generateColClass('xl', xl);
  
  return (
    <div className={`${xsClass} ${smClass} ${mdClass} ${lgClass} ${xlClass} px-2 ${className}`}>
      {children}
    </div>
  );
};

/**
 * RetroCard - A component for creating retro-styled cards
 * 
 * Props:
 * - title: Card title/header
 * - footer: Card footer content
 * - children: Card body content
 * - className: Additional CSS classes
 */
export const RetroCard = ({
  title,
  footer,
  children,
  className = ""
}) => {
  return (
    <div className={`retro-dialog h-full flex flex-col ${className}`}>
      {title && (
        <div className="pixel-card-header">
          {title}
        </div>
      )}
      
      <div className="p-4 flex-1 overflow-hidden flex flex-col">
        {children}
      </div>
      
      {footer && (
        <div className="mt-auto pt-2 border-t-2 border-retro-dark-blue">
          {footer}
        </div>
      )}
    </div>
  );
};

export default ResponsiveLayout;