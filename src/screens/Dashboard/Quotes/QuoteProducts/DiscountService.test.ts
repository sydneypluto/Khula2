import {
  DiscountCalculation,
  DiscountService,
} from 'screens/Dashboard/Quotes/QuoteProducts/DiscountService';

describe('from discounted price', () => {
  test('Discounted Price < 0', () => {
    const originalPrice = 100;
    const discountedPrice = -200;

    const actual = new DiscountService(originalPrice).fromDiscountedPrice(
      discountedPrice,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice,
      discountAmount: 0,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discounted Price = 0', () => {
    const originalPrice = 100;
    const discountedPrice = 0;

    const actual = new DiscountService(originalPrice).fromDiscountedPrice(
      discountedPrice,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice,
      discountAmount: originalPrice,
      discountPercentage: 100,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discounted Price = Original Price', () => {
    const originalPrice = 100;
    const discountedPrice = 100;

    const actual = new DiscountService(originalPrice).fromDiscountedPrice(
      discountedPrice,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice,
      discountAmount: 0,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discounted Price > Original Price', () => {
    const originalPrice = 100;
    const discountedPrice = 200;

    const actual = new DiscountService(originalPrice).fromDiscountedPrice(
      discountedPrice,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice,
      discountAmount: 0,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Valid discounted Price', () => {
    const originalPrice = 200;
    const discountedPrice = 150;

    const actual = new DiscountService(originalPrice).fromDiscountedPrice(
      discountedPrice,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice,
      discountAmount: 50,
      discountPercentage: 25,
    };
    expect(actual).toStrictEqual(expected);
  });
});

describe('from discount amount', () => {
  test('Discount Amount < 0', () => {
    const originalPrice = 100;
    const discountAmount = -100;

    const actual = new DiscountService(originalPrice).fromDiscountAmount(
      discountAmount,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: discountAmount,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount Amount = 0', () => {
    const originalPrice = 100;
    const discountAmount = 0;

    const actual = new DiscountService(originalPrice).fromDiscountAmount(
      discountAmount,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: discountAmount,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount Amount = Original Price', () => {
    const originalPrice = 100;
    const discountAmount = 100;

    const actual = new DiscountService(originalPrice).fromDiscountAmount(
      discountAmount,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: 0,
      discountAmount: originalPrice,
      discountPercentage: 100,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount Amount > Original Price', () => {
    const originalPrice = 100;
    const discountAmount = 200;

    const actual = new DiscountService(originalPrice).fromDiscountAmount(
      discountAmount,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: discountAmount,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Valid Discount Amount', () => {
    const originalPrice = 200;
    const discountAmount = 150;

    const actual = new DiscountService(originalPrice).fromDiscountAmount(
      discountAmount,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: 50,
      discountAmount: discountAmount,
      discountPercentage: 75,
    };
    expect(actual).toStrictEqual(expected);
  });
});

describe('from discount percentage', () => {
  test('Discount percentage < 0', () => {
    const originalPrice = 100;
    const discountPercentage = -100;

    const actual = new DiscountService(originalPrice).fromDiscountPercentage(
      discountPercentage,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: 0,
      discountPercentage: discountPercentage,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount percentage = 0', () => {
    const originalPrice = 100;
    const discountPercentage = 0;

    const actual = new DiscountService(originalPrice).fromDiscountPercentage(
      discountPercentage,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: 0,
      discountPercentage: 0,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount percentage = 100', () => {
    const originalPrice = 200;
    const discountPercentage = 100;

    const actual = new DiscountService(originalPrice).fromDiscountPercentage(
      discountPercentage,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: 0,
      discountAmount: 200,
      discountPercentage: discountPercentage,
    };
    expect(actual).toStrictEqual(expected);
  });

  test('Discount percentage > 100', () => {
    const originalPrice = 200;
    const discountPercentage = 150;

    const actual = new DiscountService(originalPrice).fromDiscountPercentage(
      discountPercentage,
    );
    const expected: DiscountCalculation = {
      originalPrice,
      discountedPrice: originalPrice,
      discountAmount: 0,
      discountPercentage: discountPercentage,
    };
    expect(actual).toStrictEqual(expected);
  });
});
