import { Module } from './types';

export const CURRICULUM: Module[] = [
  {
    id: 'm1',
    title: 'Module 1: Integration',
    description: 'Improper integrals, Gamma functions, and volumes of revolution.',
    color: 'blue',
    topics: [
      {
        id: 't1-1',
        title: 'Improper Integrals',
        description: 'Understanding convergence and divergence in Type-I & Type-II integrals.',
        content: 'An **improper integral** is the limit of a definite integral as an endpoint of the interval(s) of integration approaches either a specified real number or positive/negative infinity.\n\n*Type I*: Infinite Interval.\n*Type II*: Discontinuous Integrand.',
        visualType: 'plot2d',
        formulas: [
          { label: 'Type I', latex: '∫[a,∞] f(x)dx = lim(t→∞) ∫[a,t] f(x)dx' },
          { label: 'Type II', latex: '∫[a,b] f(x)dx = lim(t→b-) ∫[a,t] f(x)dx' }
        ],
        realWorldApplication: {
          title: 'Signal Processing',
          description: 'Used to calculate total energy in signals extending indefinitely.',
          icon: 'Activity'
        },
        quiz: {
          id: 'q1-1',
          question: 'Which of the following makes ∫[0,1] (1/x) dx an improper integral?',
          options: ['Infinite upper limit', 'Infinite lower limit', 'Discontinuity at x=0', 'Discontinuity at x=1'],
          correctIndex: 2,
          explanation: 'The function 1/x is undefined (infinite) at x=0, making it a Type II improper integral.'
        }
      },
      {
        id: 't1-2',
        title: 'Beta & Gamma Functions',
        description: 'Extensions of the factorial function to complex numbers.',
        content: 'The **Gamma function** Γ(n) generalizes factorials. For integer n > 0, Γ(n) = (n-1)!. The **Beta function** B(x,y) relates to Gamma via B(x,y) = (Γ(x)Γ(y))/Γ(x+y).',
        visualType: 'plot2d',
        formulas: [
          { label: 'Gamma', latex: 'Γ(n) = ∫[0,∞] x^(n-1) e^(-x) dx' },
          { label: 'Beta', latex: 'B(x,y) = ∫[0,1] t^(x-1)(1-t)^(y-1) dt' }
        ],
        realWorldApplication: {
          title: 'Probability',
          description: 'Gamma distributions model waiting times in queuing systems.',
          icon: 'Clock'
        },
        quiz: {
          id: 'q1-2',
          question: 'What is the value of Γ(5)?',
          options: ['120', '24', '6', 'Undefined'],
          correctIndex: 1,
          explanation: 'Γ(n) = (n-1)!. So Γ(5) = 4! = 4 × 3 × 2 × 1 = 24.'
        }
      },
      {
        id: 't1-3',
        title: 'Volumes of Revolution',
        description: 'Calculating volume when a curve is rotated around an axis.',
        content: 'When a region in the plane is revolved about a line, the resulting solid is a **solid of revolution**. We use the **Disk Method** or **Washer Method** to calculate these volumes.',
        visualType: 'volume',
        formulas: [
          { label: 'Disk Method', latex: 'V = π ∫[a,b] [f(x)]² dx' },
          { label: 'Washer Method', latex: 'V = π ∫[a,b] ([R(x)]² - [r(x)]²) dx' }
        ],
        realWorldApplication: {
          title: 'Engineering Design',
          description: 'Designing bottles, pistons, and aerodynamic shapes.',
          icon: 'Cylinder'
        },
        quiz: {
          id: 'q1-3',
          question: 'If y=x is rotated around the x-axis from x=0 to x=H, what shape is formed?',
          options: ['Cylinder', 'Sphere', 'Cone', 'Torus'],
          correctIndex: 2,
          explanation: 'Rotation of a linear function passing through origin creates a cone.'
        }
      }
    ]
  },
  {
    id: 'm2',
    title: 'Module 2: Differentiation',
    description: 'Taylor series, optimization, and L\'Hospital\'s rule.',
    color: 'emerald',
    topics: [
      {
        id: 't2-1',
        title: 'Taylor & Maclaurin Series',
        description: 'Approximating functions using infinite sums of polynomial terms.',
        content: 'A **Taylor series** is a representation of a function as an infinite sum of terms calculated from the values of the function\'s derivatives at a single point. A **Maclaurin series** is a Taylor series centered at zero.',
        visualType: 'taylor',
        formulas: [
          { label: 'Taylor Series', latex: 'f(x) = Σ [fⁿ(a)/n!] (x-a)ⁿ' },
          { label: 'Maclaurin', latex: 'f(x) = f(0) + f\'(0)x + ...' }
        ],
        realWorldApplication: {
          title: 'Physics Engines',
          description: 'Approximating sine/cosine functions in game physics for speed.',
          icon: 'Cpu'
        },
        quiz: {
          id: 'q2-1',
          question: 'What is the first term of the Maclaurin series for sin(x)?',
          options: ['1', 'x', 'x²', '-x'],
          correctIndex: 1,
          explanation: 'sin(0)=0, sin\'(0)=cos(0)=1. The first term is 1*x = x.'
        }
      },
      {
        id: 't2-2',
        title: 'Extreme Values',
        description: 'Finding maxima and minima of functions.',
        content: 'Critical points occur where f\'(x) = 0 or is undefined. The **First Derivative Test** and **Second Derivative Test** help classify these points as local maxima, minima, or points of inflection.',
        visualType: 'plot2d',
        formulas: [
          { label: 'Critical Point', latex: 'f\'(c) = 0' },
          { label: '2nd Deriv Test', latex: 'f\'\'(c) < 0 ⇒ Max, f\'\'(c) > 0 ⇒ Min' }
        ],
        realWorldApplication: {
          title: 'Optimization',
          description: 'Minimizing cost or maximizing strength in structural engineering.',
          icon: 'TrendingUp'
        },
        quiz: {
          id: 'q2-2',
          question: 'If f\'(c) = 0 and f\'\'(c) > 0, what is at x = c?',
          options: ['Local Maximum', 'Local Minimum', 'Inflection Point', 'None'],
          correctIndex: 1,
          explanation: 'Positive concavity (f\'\' > 0) at a critical point indicates a local minimum.'
        }
      },
      {
        id: 't2-3',
        title: 'Indeterminate Forms',
        description: 'Using L\'Hospital\'s Rule for 0/0 and ∞/∞ limits.',
        content: '**L\'Hospital\'s Rule** states that for indeterminate forms 0/0 or ∞/∞, the limit of the ratio of functions equals the limit of the ratio of their derivatives.',
        visualType: 'plot2d',
        formulas: [
          { label: 'Rule', latex: 'lim f(x)/g(x) = lim f\'(x)/g\'(x)' }
        ],
        realWorldApplication: {
          title: 'Electrical Engineering',
          description: 'Analyzing circuit response at initial time t=0.',
          icon: 'Zap'
        },
        quiz: {
          id: 'q2-3',
          question: 'Evaluate lim(x→0) sin(x)/x.',
          options: ['0', '1', 'Infinity', 'Undefined'],
          correctIndex: 1,
          explanation: 'Using L\'Hospital: deriv of sin(x) is cos(x), deriv of x is 1. lim cos(0)/1 = 1.'
        }
      }
    ]
  },
  {
    id: 'm3',
    title: 'Module 3: Sequences & Series',
    description: 'Convergence tests and Power Series applications.',
    color: 'violet',
    topics: [
      {
        id: 't3-1',
        title: 'Sequences & Convergence',
        description: 'Behavior of ordered lists of numbers.',
        content: 'A **sequence** converges if its terms approach a specific limit L as n goes to infinity. Otherwise, it diverges.',
        visualType: 'sequence',
        formulas: [
          { label: 'Limit', latex: 'lim(n→∞) a_n = L' }
        ],
        realWorldApplication: {
          title: 'Computer Algorithms',
          description: 'Iterative algorithms converging to a solution.',
          icon: 'Code'
        },
        quiz: {
          id: 'q3-1',
          question: 'Does the sequence a_n = 1/n converge?',
          options: ['Yes, to 1', 'Yes, to 0', 'No, it oscillates', 'No, it diverges'],
          correctIndex: 1,
          explanation: 'As n gets larger, 1/n gets closer and closer to 0.'
        }
      },
      {
        id: 't3-2',
        title: 'Power Series',
        description: 'Infinite series functions of a variable.',
        content: 'A **Power Series** is a series of the form Σ c_n(x-a)^n. It converges within a specific **Interval of Convergence** centered at a.',
        visualType: 'taylor', 
        formulas: [
          { label: 'Ratio Test', latex: 'L = lim |a_(n+1)/a_n|' },
          { label: 'Convergence', latex: 'Converges if L < 1' }
        ],
        realWorldApplication: {
          title: 'Control Systems',
          description: 'Modeling dynamic systems in frequency domain.',
          icon: 'Settings'
        },
        quiz: {
          id: 'q3-2',
          question: 'What determines the radius of convergence?',
          options: ['The first term', 'The Ratio Test Limit', 'The center point', 'The degree'],
          correctIndex: 1,
          explanation: 'The Ratio Test is commonly used to find the radius R where the series converges for |x-a| < R.'
        }
      }
    ]
  },
  {
    id: 'm4',
    title: 'Module 4: Multivariable',
    description: 'Partial derivatives, Gradients, and Lagrange multipliers.',
    color: 'orange',
    topics: [
      {
        id: 't4-1',
        title: 'Partial Derivatives & Gradient',
        description: 'Rates of change in multiple dimensions.',
        content: 'For z = f(x,y), the **partial derivative** ∂f/∂x represents the slope in the x-direction. The **gradient** ∇f is a vector pointing in the direction of steepest ascent.',
        visualType: 'surface',
        formulas: [
          { label: 'Gradient', latex: '∇f = <∂f/∂x, ∂f/∂y>' }
        ],
        realWorldApplication: {
          title: 'Machine Learning',
          description: 'Gradient Descent is used to train Neural Networks.',
          icon: 'Brain'
        },
        quiz: {
          id: 'q4-1',
          question: 'If f(x,y) = x² + y², what is ∂f/∂x?',
          options: ['2x + 2y', '2x', '2y', 'x + y'],
          correctIndex: 1,
          explanation: 'Treat y as constant. The derivative of x² is 2x, derivative of constant y² is 0.'
        }
      },
      {
        id: 't4-2',
        title: 'Tangent Planes',
        description: 'Linear approximation of surfaces.',
        content: 'The **tangent plane** to a surface at a point is the plane that best approximates the surface at that point. The normal vector to the plane is given by the gradient.',
        visualType: 'surface',
        formulas: [
          { label: 'Tangent Plane', latex: 'z-z0 = fx(x-x0) + fy(y-y0)' }
        ],
        realWorldApplication: {
          title: '3D Modeling',
          description: 'Calculating lighting reflection off surfaces.',
          icon: 'Box'
        },
        quiz: {
          id: 'q4-2',
          question: 'What vector is normal (perpendicular) to the tangent plane?',
          options: ['The velocity vector', 'The gradient vector', 'The position vector', 'The zero vector'],
          correctIndex: 1,
          explanation: 'The gradient vector ∇F is always normal to the level surface F(x,y,z)=c.'
        }
      }
    ]
  }
];