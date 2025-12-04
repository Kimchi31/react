import { fireEvent, render, screen } from '@testing-library/react'
import AddCar from '@/app/cars_api/modals/AddCar'
import { useMutation, useQueryClient } from '@tanstack/react-query'

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(),
  useMutation: jest.fn(),
}))

jest.mock('@/app/cars_api/components/CarDialogContent', () => {
  return function MockCarDialogContent({ handleChange }: never) {
    return <input data-testid="brand-input" name="brand" onChange={handleChange} />
  }
})

describe('AddCar component', () => {
  let mockMutate: jest.Mock
  let mockInvalidateQueries: jest.Mock

  beforeEach(() => {
    mockMutate = jest.fn()
    mockInvalidateQueries = jest.fn()
    ;(useQueryClient as jest.Mock).mockReturnValue({
      invalidateQueries: mockInvalidateQueries,
    })
    ;(useMutation as jest.Mock).mockReturnValue({
      mutate: mockMutate,
    })
  })

  test('opens dialog when "+ Add Car" is clicked', () => {
    render(<AddCar />)

    fireEvent.click(screen.getByText('+ Add Car'))

    expect(screen.getByText('New Car')).toBeInTheDocument()
  })

  test('updates car state on input change', () => {
    render(<AddCar />)

    fireEvent.click(screen.getByText('+ Add Car'))

    const input = screen.getByTestId('brand-input')

    fireEvent.change(input, { target: { value: 'Toyota', name: 'brand' } })

    fireEvent.click(screen.getByText('Save'))

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        brand: 'Toyota',
      }),
    )
  })

  test('calls mutation.mutate when Save is clicked', () => {
    render(<AddCar />)

    fireEvent.click(screen.getByText('+ Add Car'))
    fireEvent.click(screen.getByText('Save'))

    expect(mockMutate).toHaveBeenCalledTimes(1)
  })

  test('closes dialog after Save', () => {
    render(<AddCar />)

    fireEvent.click(screen.getByText('+ Add Car'))
    expect(screen.getByText('New Car')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Save'))

    expect(screen.queryByText('New Car')).not.toBeInTheDocument()
  })
})
