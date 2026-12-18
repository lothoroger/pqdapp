import React, { useState, useEffect, useRef } from 'react';
import objectMerge from 'lodash.merge';
import { HierarchicalScale } from 'chartjs-plugin-hierarchical';
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';


Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  Filler,
  HierarchicalScale,
  Legend,
  LinearScale,
  Title,
  Tooltip,
);

const defaultOptions = {
  responsvie: true,
  maintainAspectRatio: false,
  layout: {
    padding: {
      left: 24,
      right: 24,
      top: 24,
      bottom: 60,
    },
  },
  scales: {
    x: {
      title: {
        display: true,
        text: 'Date (months)',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
    },
    y: {
      title: {
        display: true,
        text: 'Number of records',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      ticks: {
        stepSize: 1,
        precision: 0,
      },
      suggestedMin: 0,
      suggestedMax: 3,
    }
  },
  plugins: {
    tooltip: {
      interaction: {
        mode: 'nearest',
      },
      callbacks: {
        label: ctx => ` ${ctx.dataset.label}: ${ctx.formattedValue}`,
      }
    }
  },
};

const CustomChart = ({ data, legend, options, type, height, width, id, onClick }) => {
  const [chartInstance, setChartInstance] = useState(undefined);
  const [blockUpdate, setBlockUpdate] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    return () => {
      destroyChart();
    };
  }, []);

  useEffect(() => {
    if (blockUpdate) {
      setBlockUpdate(false);
    } else {
      destroyChart();
      renderChart();
    }
  }, [data, legend, options, type]);

  const destroyChart = () => {
    if (chartInstance) {
      chartInstance.destroy();
      setChartInstance(undefined);
    }
  };

  const renderChart = () => {
    const mergedOptions = objectMerge({}, defaultOptions, options);
    const newChartInstance = new Chart(elementRef.current, {
      data,
      legend,
      options: mergedOptions,
      type: type || 'bar',
    });
    setChartInstance(newChartInstance);
  };

  const handleClick = (event) => {
    if (!chartInstance) return;

    const point = chartInstance.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true)[0];

    if (point) {
      setBlockUpdate(true);

      const level1 = data.labels[point.index];
      const level2 = data.datasets[point.datasetIndex].label;

      if (onClick) {
        if (typeof level1 === 'string') {
          console.log('two level: ', [level1, level2]);
          onClick([level1, level2]);
        } else {
          const level0 = data.flatLabels[data.labels[point.index].parent].label;
          console.log('three level:', [level0, level1.label, level2]);
          onClick([level0, level1.label, level2]);
        }
      }
    }
  };

  return (
    <canvas
      ref={elementRef}
      height={height}
      width={width}
      id={id}
      onClick={handleClick}
    />
  );
};

export default CustomChart;
